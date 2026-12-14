-- ============================================================
-- DADOS FICTÍCIOS: cria a área "Demonstração (dados fictícios)"
-- ============================================================
-- O mais fácil é pelo painel: no seletor de áreas, "Área de demonstração".
-- Este script faz o mesmo pelo SQL Editor, chamando a função
-- demo_workspace_create (trecho 20261129130000_area_demo.sql da migration base, onde está
-- tudo o que é criado: 3 campanhas, 9 anúncios com gasto e funil por dia,
-- visitantes, sessões, eventos, vendas ligadas pelo indexador e o mapa de
-- calor). Rodar de novo recria a área do zero.
--
-- Nada entra nas suas áreas reais, e nada é enviado ao Meta.
--
-- Para apagar: supabase/dados_demo_apagar.sql (ou excluir a área no painel).
--
-- Dono da área: o usuário dono das áreas existentes. Se o banco tiver mais
-- de um usuário, troque NULL abaixo pelo seu e-mail.
-- ============================================================

DO $$
DECLARE
  v_email text := NULL;  -- ex.: 'voce@exemplo.com'
  v_user uuid;
BEGIN
  IF v_email IS NOT NULL THEN
    SELECT id INTO v_user FROM auth.users WHERE lower(email) = lower(v_email);
    IF v_user IS NULL THEN RAISE EXCEPTION 'Nenhum usuário com o e-mail %', v_email; END IF;
  ELSE
    IF (SELECT COUNT(DISTINCT user_id) FROM workspaces) <> 1 THEN
      RAISE EXCEPTION 'Há % usuários com áreas. Preencha v_email no topo do script.',
        (SELECT COUNT(DISTINCT user_id) FROM workspaces);
    END IF;
    SELECT user_id INTO v_user FROM workspaces LIMIT 1;
  END IF;

  RAISE NOTICE 'Área de demonstração criada: %', public.demo_workspace_create(v_user);
END;
$$;
