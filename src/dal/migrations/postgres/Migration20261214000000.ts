import { Migration } from '@mikro-orm/migrations';

export class Migration20261214000000 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "tag" ("id" serial primary key, "name" varchar(255) not null, "owner_id" int null);`);

    this.addSql(`create table "garment_tags" ("garment_id" int not null, "tag_id" int not null, constraint "garment_tags_pkey" primary key ("garment_id", "tag_id"));`);

    this.addSql(`alter table "tag" add constraint "tag_owner_id_foreign" foreign key ("owner_id") references "user" ("id") on update cascade on delete cascade;`);
    this.addSql(`create index "tag_owner_id_index" on "tag" ("owner_id");`);

    this.addSql(`alter table "garment_tags" add constraint "garment_tags_garment_id_foreign" foreign key ("garment_id") references "garment" ("id") on update cascade on delete cascade;`);
    this.addSql(`alter table "garment_tags" add constraint "garment_tags_tag_id_foreign" foreign key ("tag_id") references "tag" ("id") on update cascade on delete cascade;`);
    this.addSql(`create index "garment_tags_garment_id_index" on "garment_tags" ("garment_id");`);
    this.addSql(`create index "garment_tags_tag_id_index" on "garment_tags" ("tag_id");`);

    this.addSql(`alter table "outfit" add column "subset_ids" jsonb null;`);
  }

}
