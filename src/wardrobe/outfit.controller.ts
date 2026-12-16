import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Logger,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Render,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { FastifyReply, FastifyRequest } from 'fastify';
import { I18n, I18nContext } from 'nestjs-i18n';
import { ConditionalAuthGuard } from '../auth/conditional-auth.guard';
import { Payload } from '../auth/dto/payload.dto';
import { OutfitService } from './outfit.service';
import { GarmentService } from './garment.service';
import { CalendarService } from './calendar.service';

@UseGuards(ConditionalAuthGuard)
@Controller('outfits')
export class OutfitController {
  private readonly logger = new Logger(OutfitController.name);

  constructor(
    private readonly outfitService: OutfitService,
    private readonly garmentService: GarmentService,
    private readonly calendarService: CalendarService,
  ) {}

  private userId(req: FastifyRequest): number | undefined {
    return (req['user'] as Payload | undefined)?.userId;
  }

  @Get()
  @Render('outfits/index')
  async index(@Req() req: FastifyRequest) {
    const userId = this.userId(req);
    const [outfits, subsets] = await Promise.all([
      this.outfitService.findAll(userId),
      this.outfitService.findAllSubsets(userId),
    ]);
    return {
      outfits: await this.outfitService.buildListItems(outfits, userId),
      subsets: await this.outfitService.buildListItems(subsets, userId),
    };
  }

  @Get('new')
  @Render('outfits/form')
  async newForm(
    @Req() req: FastifyRequest,
    @I18n() i18n: I18nContext,
    @Query('scheduleDate') scheduleDate?: string,
    @Query('returnTo') returnTo?: string,
    @Query('subset') subset?: string,
  ) {
    const userId = this.userId(req);
    const isSubset = subset === '1' || subset === 'true';
    const [garments, availableSubsets] = await Promise.all([
      this.garmentService.findAll(userId),
      isSubset ? Promise.resolve([]) : this.outfitService.findAvailableSubsets(userId),
    ]);
    const categoryRows = this.outfitService.buildCategoryRows(garments, [], i18n);
    return {
      outfit: null,
      isSubset,
      scheduleDate: isSubset ? null : scheduleDate || null,
      returnTo: returnTo || '/outfits',
      categoryRows,
      allCategoryRows: categoryRows,
      availableSubsets: availableSubsets.map((o) => ({ id: o.id, name: o.name })),
      selectedSubsetIds: [],
      hasBuilderContent: categoryRows.length > 0 || (!isSubset && availableSubsets.length > 0),
    };
  }

  @Post()
  async create(
    @Body()
    body: {
      name?: string;
      notes?: string;
      scheduleDate?: string;
      category?: string | string[];
      garmentId?: string | string[];
      subsetIds?: string | string[];
      isSubset?: string;
      returnTo?: string;
      returnToWeek?: string;
    },
    @Req() req: FastifyRequest,
    @Res() reply: FastifyReply,
  ) {
    const slots = this.outfitService.parseSlotsFromBody(
      body.category,
      body.garmentId,
    );
    const isSubset = body.isSubset === '1' || body.isSubset === 'true';

    const outfit = await this.outfitService.create(
      {
        name: body.name,
        notes: body.notes,
        slots,
        isSubset,
        subsetIds: isSubset
          ? []
          : this.outfitService.parseSubsetIdsFromBody(body.subsetIds),
      },
      this.userId(req),
    );
    if (!isSubset && body.scheduleDate) {
      await this.calendarService.create(
        { date: new Date(body.scheduleDate), outfitId: outfit.id },
        this.userId(req),
      );
    }
    if (body.returnTo === '/calendar') {
      const week = body.returnToWeek ?? body.scheduleDate;
      return reply.redirect(week ? `/calendar?week=${week}` : '/calendar', 302);
    }
    return reply.redirect(`/outfits/${outfit.id}`, 302);
  }

  @Post('subsets/from-selection')
  async createSubsetFromSelection(
    @Body()
    body: {
      name?: string;
      garmentIds?: string | string[];
    },
    @Req() req: FastifyRequest,
    @Res() reply: FastifyReply,
  ) {
    const raw = Array.isArray(body.garmentIds)
      ? body.garmentIds
      : body.garmentIds
        ? [body.garmentIds]
        : [];
    const garmentIds = raw
      .map((v) => Number(v))
      .filter((v) => Number.isInteger(v) && v > 0);
    const subset = await this.outfitService.createSubsetFromGarments(
      body.name,
      garmentIds,
      this.userId(req),
    );
    // Return a small HTML fragment (htmx-friendly) for the subset picker.
    reply.type('text/html; charset=utf-8');
    return reply.send(
      `<label class="flex items-center gap-2 cursor-pointer" id="subset-option-${subset.id}">
  <input type="checkbox" name="subsetIds" value="${subset.id}" class="checkbox checkbox-sm" checked>
  <span>${escapeHtml(subset.name || '')}</span>
</label>`,
    );
  }

  @Get('row-fragment')
  async rowFragment(
    @Query('category') category: string,
    @Query('index') indexStr: string,
    @Req() req: FastifyRequest,
    @Res() reply: FastifyReply,
    @I18n() i18n: I18nContext,
  ) {
    if (!category?.trim()) return reply.status(400).send();
    const garments = await this.garmentService.findAll(this.userId(req));
    const items = garments.filter((g) => g.category === category);
    const count = items.length;
    const rawIdx =
      indexStr !== undefined && indexStr !== '' ? parseInt(indexStr) : 1;
    const idx = Math.min(Math.max(isNaN(rawIdx) ? 1 : rawIdx, 0), count);
    const row = this.outfitService.buildRow(category, items, idx, i18n);
    return reply.viewPartial('partials/outfit_row', { row });
  }

  @Get(':id')
  @Render('outfits/show')
  async show(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: FastifyRequest,
  ) {
    const userId = this.userId(req);
    const outfit = await this.outfitService.findOne(id, userId);
    const [garments, subsets] = await Promise.all([
      this.outfitService.getExpandedGarments(outfit, userId),
      outfit.isSubset ? Promise.resolve([]) : this.outfitService.findSubsets(outfit, userId),
    ]);
    return { outfit, garments, subsets, isSubset: outfit.isSubset };
  }

  @Get(':id/edit')
  @Render('outfits/form')
  async editForm(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: FastifyRequest,
    @I18n() i18n: I18nContext,
    @Query('returnTo') returnTo?: string,
    @Query('returnToWeek') returnToWeek?: string,
  ) {
    const userId = this.userId(req);
    const outfit = await this.outfitService.findOne(id, userId);
    const [garments, availableSubsets] = await Promise.all([
      this.garmentService.findAll(userId),
      outfit.isSubset
        ? Promise.resolve([])
        : this.outfitService.findAvailableSubsets(userId, id),
    ]);
    const selectedGarmentIds = outfit.garments.getItems().map((g) => g.id);
    const categoryRows = this.outfitService.buildCategoryRows(
      garments,
      selectedGarmentIds,
      i18n,
      outfit.slots,
    );
    return {
      outfit,
      isSubset: outfit.isSubset,
      returnTo: returnTo || (outfit.isSubset ? '/outfits' : `/outfits/${id}`),
      returnToWeek: returnToWeek || null,
      categoryRows,
      allCategoryRows: this.outfitService.buildCategoryRows(garments, [], i18n),
      availableSubsets: availableSubsets.map((o) => ({ id: o.id, name: o.name })),
      selectedSubsetIds: outfit.subsetIds ?? [],
      hasBuilderContent:
        categoryRows.length > 0 || (!outfit.isSubset && availableSubsets.length > 0),
    };
  }

  @Post(':id/subsets/:subsetId/garments')
  async addGarmentToSubset(
    @Param('id', ParseIntPipe) id: number,
    @Param('subsetId', ParseIntPipe) subsetId: number,
    @Body() body: { garmentId?: string | number },
    @Req() req: FastifyRequest,
    @Res() reply: FastifyReply,
  ) {
    const garmentId = Number(body?.garmentId);
    if (!Number.isInteger(garmentId) || garmentId <= 0) {
      return reply.status(400).send({ ok: false, error: 'invalid_garment' });
    }

    const result = await this.outfitService.addGarmentToSubset(
      id,
      subsetId,
      garmentId,
      this.userId(req),
    );

    const garment = result.garment;
    const photo = (garment as any).photo?.fileName
      ? `/file/nobg/${(garment as any).photo.fileName}`
      : null;
    return reply.send({
      ok: true,
      alreadyPresent: result.alreadyPresent,
      garment: {
        id: garment.id,
        name: garment.name,
        photo,
      },
    });
  }

  @Post(':id/clone-as-subset')
  async cloneAsSubset(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: FastifyRequest,
    @Res() reply: FastifyReply,
  ) {
    const subset = await this.outfitService.cloneAsSubset(id, this.userId(req));
    return reply.redirect(`/outfits/${subset.id}`, 302);
  }

  @Post(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      name?: string;
      notes?: string;
      scheduleDate?: string;
      category?: string | string[];
      garmentId?: string | string[];
      subsetIds?: string | string[];
      returnTo?: string;
      returnToWeek?: string;
    },
    @Req() req: FastifyRequest,
    @Res() reply: FastifyReply,
  ) {
    const slots = this.outfitService.parseSlotsFromBody(
      body.category,
      body.garmentId,
    );

    const outfit = await this.outfitService.update(
      id,
      {
        name: body.name,
        notes: body.notes,
        slots,
        subsetIds: this.outfitService.parseSubsetIdsFromBody(body.subsetIds),
      },
      this.userId(req),
    );
    if (!outfit.isSubset && body.scheduleDate) {
      await this.calendarService.create(
        { date: new Date(body.scheduleDate), outfitId: id },
        this.userId(req),
      );
    }
    if (body.returnTo === '/calendar') {
      const week = body.returnToWeek ?? body.scheduleDate;
      return reply.redirect(week ? `/calendar?week=${week}` : '/calendar', 302);
    }
    return reply.redirect(
      body.returnTo && body.returnTo !== '/calendar'
        ? body.returnTo
        : outfit.isSubset
          ? '/outfits'
          : `/outfits/${id}`,
      302,
    );
  }

  @Delete(':id')
  @HttpCode(200)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: FastifyRequest,
    @Res() reply: FastifyReply,
  ) {
    await this.outfitService.remove(id, this.userId(req));
    reply.header('HX-Redirect', '/outfits');
    return reply.send();
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
