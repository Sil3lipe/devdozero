CREATE TABLE public.progresso (
  user_id uuid NOT NULL,
  item_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, item_id)
);
GRANT SELECT, INSERT, DELETE ON public.progresso TO authenticated;
GRANT ALL ON public.progresso TO service_role;
ALTER TABLE public.progresso ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ver próprio progresso" ON public.progresso FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "inserir próprio progresso" ON public.progresso FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "apagar próprio progresso" ON public.progresso FOR DELETE TO authenticated USING (auth.uid() = user_id);