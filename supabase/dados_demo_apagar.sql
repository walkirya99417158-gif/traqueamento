-- ============================================================
-- Apaga a área "Demonstração (dados fictícios)" e tudo o que está nela
-- ============================================================
-- As suas áreas reais não são tocadas. Pelo painel dá no mesmo: excluir a
-- área de demonstração no seletor de áreas.
--
-- Se o banco tiver mais de um usuário, troque NULL abaixo pelo seu e-mail.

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

  RAISE NOTICE 'Áreas de demonstração apagadas: %', public.demo_workspace_delete(v_user);
END;
$$;
