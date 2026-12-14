import { Migration } from '@mikro-orm/migrations';

export class Migration20261214000000 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table \`tag\` (\`id\` integer not null primary key autoincrement, \`name\` text not null, \`owner_id\` integer null, constraint \`tag_owner_id_foreign\` foreign key(\`owner_id\`) references \`user\`(\`id\`) on delete cascade on update cascade);`);
    this.addSql(`create index \`tag_owner_id_index\` on \`tag\` (\`owner_id\`);`);

    this.addSql(`create table \`garment_tags\` (\`garment_id\` integer not null, \`tag_id\` integer not null, constraint \`garment_tags_garment_id_foreign\` foreign key(\`garment_id\`) references \`garment\`(\`id\`) on delete cascade on update cascade, constraint \`garment_tags_tag_id_foreign\` foreign key(\`tag_id\`) references \`tag\`(\`id\`) on delete cascade on update cascade, primary key (\`garment_id\`, \`tag_id\`));`);
    this.addSql(`create index \`garment_tags_garment_id_index\` on \`garment_tags\` (\`garment_id\`);`);
    this.addSql(`create index \`garment_tags_tag_id_index\` on \`garment_tags\` (\`tag_id\`);`);

    this.addSql(`alter table \`outfit\` add column \`subset_ids\` json null;`);
  }

}
