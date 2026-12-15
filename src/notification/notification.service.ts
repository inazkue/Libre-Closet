import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager, EntityRepository } from '@mikro-orm/core';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { User } from '../dal/entity/user.entity';
import webpush from 'web-push';
import _ from 'lodash';
import { UserDevice } from '../dal/entity/userDevice.entity';
import { PushNotificationDto } from './dto/pushNotification.dto';

@Injectable()
export class NotificationService {
  private logger = new Logger(NotificationService.name);
  private pushEnabled = false;

  constructor(
    private configService: ConfigService,
    @InjectRepository(User)
    private userRepository: EntityRepository<User>,
    @InjectRepository(UserDevice)
    private userDeviceRepository: EntityRepository<UserDevice>,
    private readonly em: EntityManager,
  ) {
    const subject = (this.configService.get<string>('SITE_URL') || '').trim();
    const publicKey = this.configService.get<string>('PUBLIC_VAPID_KEY') || '';
    const privateKey = this.configService.get<string>('PRIVATE_VAPID_KEY') || '';
    const hasValidSubject =
      subject.startsWith('https://') || subject.startsWith('mailto:');

    if (!hasValidSubject) {
      this.logger.warn(
        `Web push disabled: SITE_URL must be an https: or mailto: URL for VAPID subject (got "${subject || '(empty)'}").`,
      );
      return;
    }
    if (!publicKey || !privateKey) {
      this.logger.warn(
        'Web push disabled: PUBLIC_VAPID_KEY/PRIVATE_VAPID_KEY are not configured.',
      );
      return;
    }

    try {
      webpush.setVapidDetails(subject, publicKey, privateKey);
      this.pushEnabled = true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Web push disabled: ${message}`);
    }
  }

  public async addUserWebPushNotificationSubscription(
    userId: any,
    subscription: webpush.PushSubscription,
    userAgent: string,
  ): Promise<void> {
    if (!this.pushEnabled) {
      this.logger.debug('Skipping web push subscription: web push is disabled.');
      return;
    }
    const user = await this.userRepository.findOneOrFail(
      { id: userId },
      {
        populate: ['userDevices'],
      },
    );
    const userDevices = await user?.userDevices?.loadItems();
    if (
      user &&
      !userDevices?.find((x) => _.isEqual(x.webPushSubscription, subscription))
    ) {
      const userDevice = this.userDeviceRepository.create({
        user: user.id,
        pushEndpoint: subscription.endpoint,
        webPushSubscription: subscription,
        userAgent,
      });
      await this.em.persistAndFlush(userDevice);
    } else {
      this.logger.warn(
        'User device web push notification subscription already stored.',
      );
    }
  }

  async sendWebPushNotification(
    notification: PushNotificationDto,
    userId: any,
  ) {
    if (!this.pushEnabled) {
      this.logger.debug('Skipping web push notification: web push is disabled.');
      return;
    }
    const user = await this.userRepository.findOneOrFail(
      { id: userId },
      {
        populate: ['userDevices'],
      },
    );
    const webPushSubscriptions = (await user.userDevices.loadItems())
      .map((x) => x.webPushSubscription)
      .filter((val) => val);
    for (const subscription of webPushSubscriptions) {
      if (subscription) {
        webpush
          .sendNotification(
            subscription,
            JSON.stringify({
              ...notification,
              icon: `${this.configService.get('SITE_URL')}/assets/${this.configService.getOrThrow('ICON_NAME')}`,
            }),
          )
          .then((log) => {
            this.logger.debug('Push notification sent.');
            this.logger.debug(log);
          })
          .catch((error) => {
            this.logger.warn(error);
          });
      }
    }
  }
}
