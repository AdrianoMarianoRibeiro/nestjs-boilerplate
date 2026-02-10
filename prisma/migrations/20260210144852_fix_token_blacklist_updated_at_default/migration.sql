-- AddDefaultToUpdatedAt
-- Esta migration corrige o problema do campo updated_at da tabela tokens_blacklist
-- que foi criado sem valor DEFAULT, causando erro "null value in column violates not-null constraint"
-- ao tentar inserir novos registros.

ALTER TABLE "tokens_blacklist" ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP;
