import { EntityRepository, wrap } from '@mikro-orm/core';
import { InjectRepository } from '@mikro-orm/nestjs';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { I18nContext } from 'nestjs-i18n';
import { Garment } from '../dal/entity/garment.entity';
import { Outfit, OutfitSlot } from '../dal/entity/outfit.entity';
import { User } from '../dal/entity/user.entity';
import { GarmentCategory } from './garment-category.enum';
import { GarmentService } from './garment.service';
import { CreateOutfitDto } from './dto/create-outfit.dto';
import { UpdateOutfitDto } from './dto/update-outfit.dto';

@Injectable()
export class OutfitService {
  private readonly logger = new Logger(OutfitService.name);

  constructor(
    @InjectRepository(Outfit)
    private readonly outfitRepository: EntityRepository<Outfit>,
    @InjectRepository(Garment)
    private readonly garmentRepository: EntityRepository<Garment>,
    @InjectRepository(User)
    private readonly userRepository: EntityRepository<User>,
    private readonly garmentService: GarmentService,
  ) {}

  private sortOutfitsByName(items: Outfit[]): Outfit[] {
    return [...items].sort((a, b) => {
      const an = (a.name || '').trim();
      const bn = (b.name || '').trim();
      const byName = an.localeCompare(bn, undefined, { sensitivity: 'base' });
      if (byName !== 0) return byName;
      return (b.id ?? 0) - (a.id ?? 0);
    });
  }

  async findAll(userId?: number): Promise<Outfit[]> {
    const where =
      userId != null
        ? { owner: { id: userId }, isSubset: false }
        : { owner: null, isSubset: false };
    const items = await this.outfitRepository.find(where, {
      populate: ['garments', 'garments.photo'],
    });
    return this.sortOutfitsByName(items);
  }

  async findAllSubsets(userId?: number): Promise<Outfit[]> {
    const where =
      userId != null
        ? { owner: { id: userId }, isSubset: true }
        : { owner: null, isSubset: true };
    const items = await this.outfitRepository.find(where, {
      populate: ['garments', 'garments.photo'],
    });
    return this.sortOutfitsByName(items);
  }

  async findOne(
    id: number,
    userId?: number,
    opts?: { expectedSubset?: boolean },
  ): Promise<Outfit> {
    const outfit = await this.outfitRepository.findOne(id, {
      populate: ['garments', 'garments.photo'],
    });
    if (!outfit) throw new NotFoundException('Outfit not found');
    if (userId != null) {
      // auth mode: must be the owner
      if (outfit.owner?.id !== userId) throw new ForbiddenException();
    } else {
      // no-auth mode: only allow ownerless outfits
      if (outfit.owner != null) throw new ForbiddenException();
    }
    if (opts?.expectedSubset === true && !outfit.isSubset) {
      throw new NotFoundException('Sub-outfit not found');
    }
    if (opts?.expectedSubset === false && outfit.isSubset) {
      throw new NotFoundException('Outfit not found');
    }
    return outfit;
  }

  async findOneByShareableId(shareableId: string): Promise<Outfit> {
    const outfit = await this.outfitRepository.findOne(
      { shareableId },
      { populate: ['garments', 'garments.photo'] },
    );
    if (!outfit) throw new NotFoundException('Outfit not found');
    return outfit;
  }

  parseSubsetIdsFromBody(
    subsetIds: string | string[] | undefined,
  ): number[] {
    const raw = Array.isArray(subsetIds)
      ? subsetIds
      : subsetIds
        ? [subsetIds]
        : [];
    const seen = new Set<number>();
    const result: number[] = [];
    for (const value of raw) {
      const id = Number(value);
      if (!Number.isInteger(id) || id <= 0 || seen.has(id)) continue;
      seen.add(id);
      result.push(id);
    }
    return result;
  }

  private async normalizeSubsetIds(
    subsetIds: number[] | undefined,
    userId: number | undefined,
    selfId?: number,
  ): Promise<number[]> {
    const ids = (subsetIds ?? []).filter((id) => id !== selfId);
    if (!ids.length) return [];
    const where = userId != null ? { owner: { id: userId } } : { owner: null };
    // Two-level model: only actual sub-outfits (isSubset=true) can be attached.
    const found = await this.outfitRepository.find({
      ...where,
      id: { $in: ids },
      isSubset: true,
    });
    const allowed = new Set(found.map((o) => o.id));
    return ids.filter((id) => allowed.has(id));
  }

  async findAvailableSubsets(userId?: number, excludeId?: number): Promise<Outfit[]> {
    const where =
      userId != null
        ? { owner: { id: userId }, isSubset: true }
        : { owner: null, isSubset: true };
    const outfits = await this.outfitRepository.find(where, {
      populate: ['garments', 'garments.photo'],
    });
    return this.sortOutfitsByName(outfits).filter((o) => o.id !== excludeId);
  }

  async findSubsets(outfit: Outfit, userId?: number): Promise<Outfit[]> {
    const ids = outfit.subsetIds ?? [];
    if (!ids.length) return [];
    const where = userId != null ? { owner: { id: userId } } : { owner: null };
    const found = await this.outfitRepository.find(
      { ...where, id: { $in: ids }, isSubset: true },
      { populate: ['garments', 'garments.photo'] },
    );
    const byId = new Map(found.map((o) => [o.id, o]));
    return ids.map((id) => byId.get(id)).filter((o): o is Outfit => !!o);
  }

  async getExpandedGarments(outfit: Outfit, userId?: number): Promise<Garment[]> {
    const ownerWhere = userId != null ? { owner: { id: userId } } : { owner: null };
    const allOutfits = await this.outfitRepository.find(ownerWhere, {
      populate: ['garments', 'garments.photo'],
    });
    const byId = new Map(allOutfits.map((o) => [o.id, o]));
    const visited = new Set<number>();
    const garments: Garment[] = [];
    const garmentIds = new Set<number>();

    const addGarments = (items: Garment[]) => {
      for (const garment of items) {
        if (garmentIds.has(garment.id)) continue;
        garmentIds.add(garment.id);
        garments.push(garment);
      }
    };

    const visit = (current: Outfit) => {
      if (visited.has(current.id)) return;
      visited.add(current.id);
      addGarments(current.garments.getItems());
      for (const subsetId of current.subsetIds ?? []) {
        const subset = byId.get(subsetId);
        if (subset) visit(subset);
      }
    };

    // Use populated current outfit when available.
    const current = byId.get(outfit.id) ?? outfit;
    visit(current);
    return garments;
  }

  async buildListItems(outfits: Outfit[], userId?: number) {
    const ownerWhere = userId != null ? { owner: { id: userId } } : { owner: null };
    const all = await this.outfitRepository.find(ownerWhere, {
      populate: ['garments', 'garments.photo'],
    });
    const byId = new Map(all.map((o) => [o.id, o]));

    const expand = (id: number, visited: Set<number>, out: Garment[], seen: Set<number>) => {
      if (visited.has(id)) return;
      visited.add(id);
      const outfit = byId.get(id);
      if (!outfit) return;
      for (const garment of outfit.garments.getItems()) {
        if (seen.has(garment.id)) continue;
        seen.add(garment.id);
        out.push(garment);
      }
      for (const subsetId of outfit.subsetIds ?? []) expand(subsetId, visited, out, seen);
    };

    return outfits.map((outfit) => {
      const garments: Garment[] = [];
      expand(outfit.id, new Set<number>(), garments, new Set<number>());
      return {
        id: outfit.id,
        name: outfit.name,
        notes: outfit.notes,
        shareableId: outfit.shareableId,
        garments,
        subsetCount: (outfit.subsetIds ?? []).length,
      };
    });
  }

  async create(dto: CreateOutfitDto, userId?: number): Promise<Outfit> {
    const isSubset = dto.isSubset === true;
    const outfit = this.outfitRepository.create({
      name: dto.name,
      notes: dto.notes,
      slots: dto.slots,
      isSubset,
      subsetIds: isSubset
        ? []
        : await this.normalizeSubsetIds(dto.subsetIds, userId),
    });

    const garmentIds =
      dto.slots
        ?.map((s) => s.garmentId)
        .filter((id): id is number => id !== null) ?? [];

    if (garmentIds.length) {
      const where = userId != null ? { owner: { id: userId } } : { owner: null };
      const garments = await this.garmentRepository.find({
        ...where,
        id: { $in: garmentIds },
      });
      outfit.garments.set(garments);
    }

    if (userId != null) {
      const user = await this.userRepository.findOneOrFail(userId);
      outfit.owner = user as any;
    }

    await this.outfitRepository.getEntityManager().persistAndFlush(outfit);
    return outfit;
  }

  async update(
    id: number,
    dto: UpdateOutfitDto,
    userId?: number,
  ): Promise<Outfit> {
    const outfit = await this.findOne(id, userId);

    wrap(outfit).assign({
      name: dto.name ?? outfit.name,
      notes: dto.notes ?? outfit.notes,
      slots: dto.slots ?? outfit.slots,
    });

    if (!outfit.isSubset && 'subsetIds' in dto) {
      outfit.subsetIds = await this.normalizeSubsetIds(dto.subsetIds, userId, id);
    } else if (outfit.isSubset) {
      outfit.subsetIds = [];
    }

    if (dto.slots !== undefined) {
      const garmentIds = dto.slots
        .map((s) => s.garmentId)
        .filter((id): id is number => id !== null);
      const where = userId != null ? { owner: { id: userId } } : { owner: null };
      const garments = await this.garmentRepository.find({
        ...where,
        id: { $in: garmentIds },
      });
      outfit.garments.set(garments);
    }

    await this.outfitRepository.getEntityManager().flush();
    return outfit;
  }

  async remove(id: number, userId?: number): Promise<void> {
    const outfit = await this.findOne(id, userId);
    const ownerWhere = userId != null ? { owner: { id: userId } } : { owner: null };
    const referencing = await this.outfitRepository.find({
      ...ownerWhere,
      subsetIds: { $ne: null },
    });
    for (const other of referencing) {
      const ids = other.subsetIds ?? [];
      if (!ids.includes(id)) continue;
      other.subsetIds = ids.filter((x) => x !== id);
    }
    await this.outfitRepository.getEntityManager().removeAndFlush(outfit);
  }

  async createSubsetFromGarments(
    name: string | undefined,
    garmentIds: number[],
    userId?: number,
  ): Promise<Outfit> {
    const uniqueIds = [
      ...new Set(garmentIds.filter((id) => Number.isInteger(id) && id > 0)),
    ];
    const where =
      userId != null ? { owner: { id: userId } } : { owner: null };
    const garments = uniqueIds.length
      ? await this.garmentRepository.find({ ...where, id: { $in: uniqueIds } })
      : [];
    const byId = new Map(garments.map((g) => [g.id, g]));
    const ordered = uniqueIds
      .map((id) => byId.get(id))
      .filter((g): g is Garment => !!g);
    const slots = ordered.map((g) => ({
      category: g.category,
      garmentId: g.id,
    }));
    return this.create(
      { name: name?.trim() || undefined, slots, isSubset: true, subsetIds: [] },
      userId,
    );
  }

  async cloneAsSubset(
    outfitId: number,
    userId?: number,
  ): Promise<Outfit> {
    const outfit = await this.findOne(outfitId, userId, { expectedSubset: false });
    const garments = outfit.garments.getItems();
    const slots = (outfit.slots?.length ? outfit.slots : null)
      ? (outfit.slots as OutfitSlot[])
          .filter((s) => s.garmentId != null)
          .map((s) => ({ category: s.category, garmentId: s.garmentId }))
      : garments.map((g) => ({ category: g.category, garmentId: g.id }));

    const baseName = (outfit.name || '').trim();
    const name = baseName ? `${baseName}` : undefined;
    return this.create(
      {
        name,
        notes: outfit.notes,
        slots,
        isSubset: true,
        subsetIds: [],
      },
      userId,
    );
  }

  async addGarmentToSubset(
    outfitId: number,
    subsetId: number,
    garmentId: number,
    userId?: number,
  ): Promise<{ subset: Outfit; garment: Garment; alreadyPresent: boolean }> {
    const outfit = await this.findOne(outfitId, userId, { expectedSubset: false });
    if (!(outfit.subsetIds ?? []).includes(subsetId)) {
      throw new NotFoundException('Sub-outfit not found in this outfit');
    }

    const subset = await this.findOne(subsetId, userId, { expectedSubset: true });

    const ownerWhere = userId != null ? { owner: { id: userId } } : { owner: null };
    const garment = await this.garmentRepository.findOne(
      { ...ownerWhere, id: garmentId },
      { populate: ['photo'] },
    );
    if (!garment) throw new NotFoundException('Garment not found');

    // Ensure the garment belongs to the parent outfit view (direct or via subset).
    const inParentDirect = outfit.garments
      .getItems()
      .some((g) => g.id === garment.id);
    let inParent = inParentDirect;
    if (!inParent) {
      const subsetIds = outfit.subsetIds ?? [];
      if (subsetIds.length) {
        const subsets = await this.outfitRepository.find(
          { ...ownerWhere, id: { $in: subsetIds }, isSubset: true },
          { populate: ['garments'] },
        );
        inParent = subsets.some((s) =>
          s.garments.getItems().some((g) => g.id === garment.id),
        );
      }
    }
    if (!inParent) {
      throw new BadRequestException('Garment is not part of this outfit');
    }

    const alreadyPresent = subset.garments
      .getItems()
      .some((g) => g.id === garment.id);
    if (!alreadyPresent) {
      subset.garments.add(garment);
      const slots = [...(subset.slots ?? [])];
      const slotExists = slots.some((s) => s.garmentId === garment.id);
      if (!slotExists) {
        slots.push({ category: garment.category, garmentId: garment.id });
      }
      subset.slots = slots;
      await this.outfitRepository.getEntityManager().flush();
    }

    return { subset, garment, alreadyPresent };
  }

  parseSlotsFromBody(
    category: string | string[] | undefined,
    garmentId: string | string[] | undefined,
  ): OutfitSlot[] {
    const cats = Array.isArray(category)
      ? category
      : category
        ? [category]
        : [];
    const ids = Array.isArray(garmentId)
      ? garmentId
      : garmentId
        ? [garmentId]
        : [];
    return cats.map((cat, i) => ({
      category: cat,
      garmentId: ids[i] ? Number(ids[i]) : null,
    }));
  }

  buildCategoryRows(
    garments: Garment[],
    selectedIds: number[],
    i18n: I18nContext,
    slots?: OutfitSlot[],
  ) {
    const grouped: Partial<Record<string, Garment[]>> = {};
    for (const g of garments) {
      (grouped[g.category] ??= []).push(g);
    }

    const toRow = (
      category: string,
      items: Garment[],
      selectedId: number | null,
      defaultFirst = false,
    ) => {
      const selectedIdx =
        selectedId != null ? items.findIndex((g) => g.id === selectedId) : -1;
      let idx = 0;
      if (selectedIdx >= 0) {
        idx = selectedIdx + 1;
      } else if (defaultFirst && items.length > 0) {
        idx = 1;
      }
      return this.buildRow(category, items, idx, i18n);
    };

    // Slot-based path: preserves saved order and duplicate categories
    if (slots?.length) {
      return slots
        .filter((slot) => grouped[slot.category]?.length)
        .map((slot) => {
          const items = grouped[slot.category]!;
          const selected =
            slot.garmentId != null
              ? (items.find((g) => g.id === slot.garmentId) ?? null)
              : null;
          return toRow(slot.category, items, selected?.id ?? null, false);
        });
    }

    // Fallback: enum order, one row per category with garments
    const enumOrder = Object.values(GarmentCategory);
    const orderedKeys = [
      ...enumOrder.filter((c) => grouped[c]?.length),
      ...Object.keys(grouped)
        .filter(
          (c) => !(enumOrder as string[]).includes(c) && grouped[c]?.length,
        )
        .sort(),
    ];
    return orderedKeys.map((cat) => {
      const items = grouped[cat]!;
      const selected = items.find((g) => selectedIds.includes(g.id)) ?? null;
      return toRow(cat, items, selected?.id ?? null, true);
    });
  }

  buildRow(category: string, items: Garment[], idx: number, i18n: I18nContext) {
    const count = items.length;
    const sel = idx > 0 ? (items[idx - 1] ?? null) : null;
    return {
      value: category,
      label: this.garmentService.resolveCategoryLabel(category, i18n),
      garmentCount: count,
      currentIndex: idx,
      prevIndex: idx === 0 ? count : idx - 1,
      nextIndex: idx === count ? 0 : idx + 1,
      currentGarment: sel
        ? {
            id: sel.id,
            name: sel.name,
            photo: sel.photo ? `/file/nobg/${sel.photo.fileName}` : null,
            brand: sel.brand ?? null,
            color: sel.color ?? null,
            size: sel.size ?? null,
            notes: sel.notes ?? null,
          }
        : null,
      garmentId: sel?.id ?? null,
    };
  }
}
