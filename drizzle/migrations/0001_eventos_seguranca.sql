CREATE TABLE public.eventos_seguranca (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  tipo text NOT NULL,
  dispositivo text NOT NULL DEFAULT '',
  navegador text NOT NULL DEFAULT '',
  suspeito boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.eventos_seguranca TO authenticated;
GRANT ALL ON public.eventos_seguranca TO service_role;
ALTER TABLE public.eventos_seguranca ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ver próprios eventos" ON public.eventos_seguranca FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "registrar próprios eventos" ON public.eventos_seguranca FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND tipo IN ('login','logout','novo_dispositivo','exportou_dados','apagou_progresso'));
CREATE INDEX eventos_seguranca_user_idx ON public.eventos_seguranca (user_id, created_at DESC);