REVOKE ALL ON public.progresso FROM anon;
REVOKE ALL ON public.eventos_seguranca FROM anon;

ALTER TABLE public.progresso ADD CONSTRAINT progresso_item_formato CHECK (item_id ~ '^[a-z0-9-]{1,120}$') NOT VALID;
ALTER TABLE public.eventos_seguranca ADD CONSTRAINT eventos_tamanho CHECK (length(dispositivo) <= 300 AND length(navegador) <= 100) NOT VALID;

-- Limite de gravações por usuário (anti-abuso / anti-spam no banco)
CREATE OR REPLACE FUNCTION public.limitar_gravacoes()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n int; limite int;
BEGIN
  IF TG_TABLE_NAME = 'progresso' THEN
    SELECT count(*) INTO n FROM public.progresso WHERE user_id = NEW.user_id AND created_at > now() - interval '1 minute';
    limite := 400;
    IF (SELECT count(*) FROM public.progresso WHERE user_id = NEW.user_id) >= 5000 THEN
      RAISE EXCEPTION 'Limite de itens atingido';
    END IF;
  ELSE
    SELECT count(*) INTO n FROM public.eventos_seguranca WHERE user_id = NEW.user_id AND created_at > now() - interval '1 minute';
    limite := 20;
  END IF;
  IF n >= limite THEN
    RAISE EXCEPTION 'Muitas requisições, tente mais tarde' USING ERRCODE = '54000';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.limitar_gravacoes() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER progresso_limite BEFORE INSERT ON public.progresso FOR EACH ROW EXECUTE FUNCTION public.limitar_gravacoes();
CREATE TRIGGER eventos_limite BEFORE INSERT ON public.eventos_seguranca FOR EACH ROW EXECUTE FUNCTION public.limitar_gravacoes();

-- Impede falsificar data/flag de eventos
CREATE OR REPLACE FUNCTION public.normalizar_evento()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.created_at := now();
  NEW.suspeito := (NEW.tipo = 'novo_dispositivo');
  RETURN NEW;
END $$;
CREATE TRIGGER eventos_normalizar BEFORE INSERT ON public.eventos_seguranca FOR EACH ROW EXECUTE FUNCTION public.normalizar_evento();