CREATE TABLE "materials" (
	"id" text PRIMARY KEY,
	"draft" jsonb,
	"published" jsonb,
	"published_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
