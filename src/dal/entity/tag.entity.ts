import {
  Collection,
  Entity,
  ManyToMany,
  ManyToOne,
  PrimaryKey,
  Property,
  type Ref,
} from '@mikro-orm/core';
import { Garment } from './garment.entity';
import { User } from './user.entity';

@Entity()
export class Tag {
  @PrimaryKey()
  public id!: number;

  @Property()
  public name!: string;

  @ManyToOne({
    entity: () => User,
    deleteRule: 'cascade',
    ref: true,
    nullable: true,
  })
  public owner?: Ref<User>;

  @ManyToMany(() => Garment, (garment) => garment.tags)
  public garments = new Collection<Garment>(this);
}
