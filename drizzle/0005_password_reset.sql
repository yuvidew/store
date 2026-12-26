DROP INDEX "otps_user_purpose_idx";--> statement-breakpoint
ALTER TABLE "otps" ADD COLUMN "reset_token_hash" text;--> statement-breakpoint
CREATE UNIQUE INDEX "otps_user_purpose_unique" ON "otps" USING btree ("user_id","purpose");--> statement-breakpoint
ALTER TABLE "otps" ADD CONSTRAINT "otps_reset_token_hash_unique" UNIQUE("reset_token_hash");