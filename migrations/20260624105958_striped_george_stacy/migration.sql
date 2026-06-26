CREATE TABLE `agent_actions` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`thread_id` text NOT NULL,
	`message_id` text,
	`resume_id` text,
	`kind` text NOT NULL,
	`status` text DEFAULT 'applied' NOT NULL,
	`title` text NOT NULL,
	`summary` text,
	`operations` text NOT NULL,
	`snapshot_data` text,
	`base_updated_at` integer NOT NULL,
	`applied_updated_at` integer NOT NULL,
	`reverted_at` integer,
	`revert_message` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_agent_actions_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_agent_actions_thread_id_agent_threads_id_fk` FOREIGN KEY (`thread_id`) REFERENCES `agent_threads`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_agent_actions_message_id_agent_messages_id_fk` FOREIGN KEY (`message_id`) REFERENCES `agent_messages`(`id`) ON DELETE SET NULL,
	CONSTRAINT `fk_agent_actions_resume_id_resume_id_fk` FOREIGN KEY (`resume_id`) REFERENCES `resume`(`id`) ON DELETE SET NULL
);
--> statement-breakpoint
CREATE TABLE `agent_attachments` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`thread_id` text NOT NULL,
	`message_id` text,
	`storage_key` text NOT NULL,
	`filename` text NOT NULL,
	`media_type` text NOT NULL,
	`size` integer NOT NULL,
	`created_at` integer NOT NULL,
	CONSTRAINT `fk_agent_attachments_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_agent_attachments_thread_id_agent_threads_id_fk` FOREIGN KEY (`thread_id`) REFERENCES `agent_threads`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_agent_attachments_message_id_agent_messages_id_fk` FOREIGN KEY (`message_id`) REFERENCES `agent_messages`(`id`) ON DELETE SET NULL
);
--> statement-breakpoint
CREATE TABLE `agent_messages` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`thread_id` text NOT NULL,
	`role` text NOT NULL,
	`status` text DEFAULT 'completed' NOT NULL,
	`sequence` integer NOT NULL,
	`ui_message` text NOT NULL,
	`error` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_agent_messages_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_agent_messages_thread_id_agent_threads_id_fk` FOREIGN KEY (`thread_id`) REFERENCES `agent_threads`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `agent_threads` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`ai_provider_id` text,
	`source_resume_id` text,
	`working_resume_id` text,
	`title` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`active_run_id` text,
	`active_stream_id` text,
	`active_run_started_at` integer,
	`last_message_at` integer NOT NULL,
	`archived_at` integer,
	`deleted_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_agent_threads_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_agent_threads_ai_provider_id_ai_providers_id_fk` FOREIGN KEY (`ai_provider_id`) REFERENCES `ai_providers`(`id`) ON DELETE SET NULL,
	CONSTRAINT `fk_agent_threads_source_resume_id_resume_id_fk` FOREIGN KEY (`source_resume_id`) REFERENCES `resume`(`id`) ON DELETE SET NULL,
	CONSTRAINT `fk_agent_threads_working_resume_id_resume_id_fk` FOREIGN KEY (`working_resume_id`) REFERENCES `resume`(`id`) ON DELETE SET NULL
);
--> statement-breakpoint
CREATE TABLE `ai_providers` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`label` text NOT NULL,
	`provider` text NOT NULL,
	`model` text NOT NULL,
	`base_url` text,
	`encrypted_api_key` text NOT NULL,
	`api_key_salt` text NOT NULL,
	`api_key_hash` text NOT NULL,
	`api_key_preview` text NOT NULL,
	`test_status` text DEFAULT 'untested' NOT NULL,
	`test_error` text,
	`last_tested_at` integer,
	`last_used_at` integer,
	`enabled` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_ai_providers_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `account` (
	`id` text PRIMARY KEY,
	`account_id` text NOT NULL,
	`provider_id` text DEFAULT 'credential' NOT NULL,
	`user_id` text NOT NULL,
	`scope` text,
	`id_token` text,
	`password` text,
	`access_token` text,
	`refresh_token` text,
	`access_token_expires_at` integer,
	`refresh_token_expires_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_account_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `apikey` (
	`id` text PRIMARY KEY,
	`name` text,
	`start` text,
	`prefix` text,
	`key` text NOT NULL,
	`config_id` text DEFAULT 'default' NOT NULL,
	`reference_id` text NOT NULL,
	`refill_interval` integer,
	`refill_amount` integer,
	`last_refill_at` integer,
	`enabled` integer DEFAULT true NOT NULL,
	`rate_limit_enabled` integer DEFAULT false NOT NULL,
	`rate_limit_time_window` integer DEFAULT 86400000,
	`rate_limit_max` integer DEFAULT 10,
	`request_count` integer DEFAULT 0 NOT NULL,
	`remaining` integer,
	`last_request` integer,
	`expires_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`permissions` text,
	`metadata` text,
	CONSTRAINT `fk_apikey_reference_id_user_id_fk` FOREIGN KEY (`reference_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `jwks` (
	`id` text PRIMARY KEY,
	`public_key` text NOT NULL,
	`private_key` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer
);
--> statement-breakpoint
CREATE TABLE `oauth_access_token` (
	`id` text PRIMARY KEY,
	`token` text NOT NULL,
	`client_id` text NOT NULL,
	`session_id` text,
	`user_id` text,
	`reference_id` text,
	`refresh_id` text,
	`expires_at` integer,
	`created_at` integer,
	`scopes` text NOT NULL,
	CONSTRAINT `fk_oauth_access_token_client_id_oauth_client_client_id_fk` FOREIGN KEY (`client_id`) REFERENCES `oauth_client`(`client_id`) ON DELETE CASCADE,
	CONSTRAINT `fk_oauth_access_token_session_id_session_id_fk` FOREIGN KEY (`session_id`) REFERENCES `session`(`id`) ON DELETE SET NULL,
	CONSTRAINT `fk_oauth_access_token_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_oauth_access_token_refresh_id_oauth_refresh_token_id_fk` FOREIGN KEY (`refresh_id`) REFERENCES `oauth_refresh_token`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `oauth_client` (
	`id` text PRIMARY KEY,
	`client_id` text NOT NULL,
	`client_secret` text,
	`disabled` integer DEFAULT false,
	`skip_consent` integer,
	`enable_end_session` integer,
	`subject_type` text,
	`scopes` text,
	`user_id` text,
	`created_at` integer,
	`updated_at` integer,
	`name` text,
	`uri` text,
	`icon` text,
	`contacts` text,
	`tos` text,
	`policy` text,
	`software_id` text,
	`software_version` text,
	`software_statement` text,
	`redirect_uris` text NOT NULL,
	`post_logout_redirect_uris` text,
	`token_endpoint_auth_method` text,
	`grant_types` text,
	`response_types` text,
	`public` integer,
	`type` text,
	`require_pkce` integer,
	`reference_id` text,
	`metadata` text,
	CONSTRAINT `fk_oauth_client_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `oauth_consent` (
	`id` text PRIMARY KEY,
	`client_id` text NOT NULL,
	`user_id` text,
	`reference_id` text,
	`scopes` text NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	CONSTRAINT `fk_oauth_consent_client_id_oauth_client_client_id_fk` FOREIGN KEY (`client_id`) REFERENCES `oauth_client`(`client_id`) ON DELETE CASCADE,
	CONSTRAINT `fk_oauth_consent_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `oauth_refresh_token` (
	`id` text PRIMARY KEY,
	`token` text NOT NULL,
	`client_id` text NOT NULL,
	`session_id` text,
	`user_id` text NOT NULL,
	`reference_id` text,
	`expires_at` integer,
	`created_at` integer,
	`revoked` integer,
	`auth_time` integer,
	`scopes` text NOT NULL,
	CONSTRAINT `fk_oauth_refresh_token_client_id_oauth_client_client_id_fk` FOREIGN KEY (`client_id`) REFERENCES `oauth_client`(`client_id`) ON DELETE CASCADE,
	CONSTRAINT `fk_oauth_refresh_token_session_id_session_id_fk` FOREIGN KEY (`session_id`) REFERENCES `session`(`id`) ON DELETE SET NULL,
	CONSTRAINT `fk_oauth_refresh_token_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `passkey` (
	`id` text PRIMARY KEY,
	`name` text,
	`aaguid` text,
	`public_key` text NOT NULL,
	`credential_id` text NOT NULL,
	`counter` integer NOT NULL,
	`device_type` text NOT NULL,
	`backed_up` integer DEFAULT false NOT NULL,
	`transports` text NOT NULL,
	`user_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_passkey_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `session` (
	`id` text PRIMARY KEY,
	`token` text NOT NULL UNIQUE,
	`ip_address` text,
	`user_agent` text,
	`impersonated_by` text,
	`user_id` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_session_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `two_factor` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`secret` text NOT NULL,
	`backup_codes` text NOT NULL,
	`verified` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_two_factor_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` text PRIMARY KEY,
	`image` text,
	`name` text NOT NULL,
	`email` text NOT NULL UNIQUE,
	`email_verified` integer DEFAULT false NOT NULL,
	`username` text NOT NULL UNIQUE,
	`display_username` text NOT NULL UNIQUE,
	`two_factor_enabled` integer DEFAULT false NOT NULL,
	`last_active_at` integer,
	`role` text DEFAULT 'user',
	`banned` integer DEFAULT false,
	`ban_reason` text,
	`ban_expires` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `verification` (
	`id` text PRIMARY KEY,
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `resume` (
	`id` text PRIMARY KEY,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`tags` text NOT NULL,
	`is_public` integer DEFAULT false NOT NULL,
	`is_locked` integer DEFAULT false NOT NULL,
	`password` text,
	`data` text NOT NULL,
	`user_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_resume_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
	CONSTRAINT `resume_slug_user_unique` UNIQUE(`slug`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `resume_analysis` (
	`id` text PRIMARY KEY,
	`analysis` text NOT NULL,
	`resume_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_resume_analysis_resume_id_resume_id_fk` FOREIGN KEY (`resume_id`) REFERENCES `resume`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `resume_statistics` (
	`id` text PRIMARY KEY,
	`views` integer DEFAULT 0 NOT NULL,
	`downloads` integer DEFAULT 0 NOT NULL,
	`last_viewed_at` integer,
	`last_downloaded_at` integer,
	`resume_id` text NOT NULL UNIQUE,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_resume_statistics_resume_id_resume_id_fk` FOREIGN KEY (`resume_id`) REFERENCES `resume`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX `agent_action_thread_created_idx` ON `agent_actions` (`thread_id`,"created_at" desc);--> statement-breakpoint
CREATE INDEX `agent_action_resume_idx` ON `agent_actions` (`resume_id`);--> statement-breakpoint
CREATE INDEX `agent_action_message_idx` ON `agent_actions` (`message_id`);--> statement-breakpoint
CREATE INDEX `agent_attachment_thread_idx` ON `agent_attachments` (`thread_id`);--> statement-breakpoint
CREATE INDEX `agent_attachment_message_idx` ON `agent_attachments` (`message_id`);--> statement-breakpoint
CREATE INDEX `agent_attachment_user_idx` ON `agent_attachments` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `agent_message_thread_seq_unique` ON `agent_messages` (`thread_id`,`sequence`);--> statement-breakpoint
CREATE INDEX `agent_message_user_created_idx` ON `agent_messages` (`user_id`,"created_at" desc);--> statement-breakpoint
CREATE INDEX `agent_thread_user_status_last_msg_idx` ON `agent_threads` (`user_id`,`status`,"last_message_at" desc);--> statement-breakpoint
CREATE INDEX `agent_thread_working_resume_idx` ON `agent_threads` (`working_resume_id`);--> statement-breakpoint
CREATE INDEX `agent_thread_ai_provider_idx` ON `agent_threads` (`ai_provider_id`);--> statement-breakpoint
CREATE INDEX `ai_provider_user_enabled_idx` ON `ai_providers` (`user_id`,`enabled`);--> statement-breakpoint
CREATE INDEX `ai_provider_user_last_used_idx` ON `ai_providers` (`user_id`,"last_used_at" desc);--> statement-breakpoint
CREATE INDEX `ai_provider_user_created_idx` ON `ai_providers` (`user_id`,"created_at" asc);--> statement-breakpoint
CREATE INDEX `account_user_id_idx` ON `account` (`user_id`);--> statement-breakpoint
CREATE INDEX `apikey_reference_id_idx` ON `apikey` (`reference_id`);--> statement-breakpoint
CREATE INDEX `apikey_key_idx` ON `apikey` (`key`);--> statement-breakpoint
CREATE INDEX `apikey_config_id_idx` ON `apikey` (`config_id`);--> statement-breakpoint
CREATE INDEX `apikey_enabled_ref_idx` ON `apikey` (`enabled`,`reference_id`);--> statement-breakpoint
CREATE INDEX `oauth_access_token_token_idx` ON `oauth_access_token` (`token`);--> statement-breakpoint
CREATE INDEX `oauth_client_client_id_idx` ON `oauth_client` (`client_id`);--> statement-breakpoint
CREATE INDEX `oauth_consent_user_client_idx` ON `oauth_consent` (`user_id`,`client_id`);--> statement-breakpoint
CREATE INDEX `oauth_refresh_token_token_idx` ON `oauth_refresh_token` (`token`);--> statement-breakpoint
CREATE INDEX `passkey_user_id_idx` ON `passkey` (`user_id`);--> statement-breakpoint
CREATE INDEX `session_token_user_idx` ON `session` (`token`,`user_id`);--> statement-breakpoint
CREATE INDEX `session_expires_at_idx` ON `session` (`expires_at`);--> statement-breakpoint
CREATE INDEX `two_factor_user_id_idx` ON `two_factor` (`user_id`);--> statement-breakpoint
CREATE INDEX `two_factor_secret_idx` ON `two_factor` (`secret`);--> statement-breakpoint
CREATE INDEX `user_created_at_idx` ON `user` ("created_at" asc);--> statement-breakpoint
CREATE UNIQUE INDEX `user_email_lower_unique_idx` ON `user` (lower("email"));--> statement-breakpoint
CREATE INDEX `verification_identifier_idx` ON `verification` (`identifier`);--> statement-breakpoint
CREATE INDEX `resume_user_id_idx` ON `resume` (`user_id`);--> statement-breakpoint
CREATE INDEX `resume_created_at_idx` ON `resume` ("created_at" asc);--> statement-breakpoint
CREATE INDEX `resume_user_updated_idx` ON `resume` (`user_id`,"updated_at" desc);--> statement-breakpoint
CREATE INDEX `resume_public_slug_user_idx` ON `resume` (`is_public`,`slug`,`user_id`);--> statement-breakpoint
CREATE INDEX `resume_analysis_resume_id_idx` ON `resume_analysis` (`resume_id`);