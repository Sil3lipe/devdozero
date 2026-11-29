CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text NOT NULL DEFAULT '' CHECK (length(nome) <= 100),
  telefone text NOT NULL DEFAULT '' CHECK (telefone ~ '^[0-9+() -]{0,20}$'),
  email text NOT NULL DEFAULT '' CHECK (length(email) <= 255),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ver próprio perfil" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "editar próprio perfil" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.criar_perfil()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, nome, telefone, email)
  VALUES (
    NEW.id,
    left(coalesce(NEW.raw_user_meta_data->>'nome', NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''), 100),
    CASE WHEN coalesce(NEW.raw_user_meta_data->>'telefone','') ~ '^[0-9+() -]{0,20}$' THEN coalesce(NEW.raw_user_meta_data->>'telefone','') ELSE '' END,
    left(coalesce(NEW.email, ''), 255)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.criar_perfil() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER ao_criar_usuario AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.criar_perfil();

CREATE OR REPLACE FUNCTION public.perfil_protegido()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.id := OLD.id; NEW.email := OLD.email; NEW.created_at := OLD.created_at; NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER perfil_update BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.perfil_protegido();