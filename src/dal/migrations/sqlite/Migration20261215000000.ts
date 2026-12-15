import { Migration } from '@mikro-orm/migrations';

export class Migration20261215000000 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table \`outfit\` add column \`is_subset\` integer not null default false;`);
    // Best-effort: mark outfits already referenced as sub-outfits.
    this.addSql(`update \`outfit\` set \`is_subset\` = 1 where id in (select distinct cast(json_each.value as integer) from \`outfit\`, json_each(\`outfit\`.\`subset_ids\`) where \`outfit\`.\`subset_ids\` is not null);`);
    // A sub-outfit cannot contain sub-outfits in the 2-level model.
    this.addSql(`update \`outfit\` set \`subset_ids\` = null where \`is_subset\` = 1;`);
  }

}
