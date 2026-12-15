import { Migration } from '@mikro-orm/migrations';

export class Migration20261215000000 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "outfit" add column "is_subset" boolean not null default false;`);
    // Best-effort: mark outfits already referenced as sub-outfits.
    this.addSql(`update "outfit" set "is_subset" = true where id in (select distinct (elem)::int from "outfit" o, jsonb_array_elements_text(o."subset_ids") as elem where o."subset_ids" is not null and elem ~ '^[0-9]+$');`);
    // A sub-outfit cannot contain sub-outfits in the 2-level model.
    this.addSql(`update "outfit" set "subset_ids" = null where "is_subset" = true;`);
  }

}
