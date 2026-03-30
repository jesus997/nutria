-- Add slug column as nullable first, populate, then make unique+required
ALTER TABLE "Food" ADD COLUMN "slug" TEXT;

-- Generate slugs from existing names (lowercase, accents removed, spaces to hyphens)
UPDATE "Food" SET "slug" = lower(
  regexp_replace(
    translate(name,
      'áàäâãåéèëêíìïîóòöôõúùüûñçÁÀÄÂÃÅÉÈËÊÍÌÏÎÓÒÖÔÕÚÙÜÛÑÇ',
      'aaaaaaeeeeiiiioooooouuuuncaaaaaaeeeeiiiioooooouuuunc'
    ),
    '[^a-z0-9]+', '-', 'g'
  )
);

-- Remove leading/trailing hyphens
UPDATE "Food" SET "slug" = trim(both '-' from "slug");

-- Make unique and required
ALTER TABLE "Food" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "Food_slug_key" ON "Food"("slug");
