-- PROFILES TABLE (extends auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('admin', 'client', 'logist')),
  full_name TEXT,
  phone TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- LOGISTS AVAILABLE (для клиентов выбирать логиста)
CREATE TABLE public.logists_available (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  logist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  service_address TEXT NOT NULL,
  coverage_area TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(logist_id, service_address)
);

-- PARCELS TABLE
CREATE TABLE public.parcels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  logist_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'CREATED' CHECK (status IN (
    'CREATED', 'ASSIGNED', 'RECEIVED', 'SHIPPED', 'PAID', 'ARCHIVED'
  )),
  description TEXT,
  weight_kg DECIMAL(10, 2),
  tracking_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  assigned_at TIMESTAMP WITH TIME ZONE,
  received_at TIMESTAMP WITH TIME ZONE,
  shipped_at TIMESTAMP WITH TIME ZONE,
  paid_at TIMESTAMP WITH TIME ZONE
);

-- PARCEL STATUS HISTORY
CREATE TABLE public.parcel_statuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parcel_id UUID NOT NULL REFERENCES public.parcels(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  changed_by_id UUID NOT NULL REFERENCES public.profiles(id),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- UPLOADS (labels, confirmations, photos, videos)
CREATE TABLE public.uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parcel_id UUID NOT NULL REFERENCES public.parcels(id) ON DELETE CASCADE,
  file_type TEXT NOT NULL CHECK (file_type IN ('label', 'payment_confirmation', 'photo', 'video')),
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size_bytes INT,
  uploaded_by_id UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- NOTIFICATIONS
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parcel_id UUID REFERENCES public.parcels(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INDEXES for performance
CREATE INDEX idx_parcels_client_id ON public.parcels(client_id);
CREATE INDEX idx_parcels_logist_id ON public.parcels(logist_id);
CREATE INDEX idx_parcels_status ON public.parcels(status);
CREATE INDEX idx_parcels_created_at ON public.parcels(created_at DESC);
CREATE INDEX idx_parcel_statuses_parcel_id ON public.parcel_statuses(parcel_id);
CREATE INDEX idx_uploads_parcel_id ON public.uploads(parcel_id);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX idx_logists_available_logist_id ON public.logists_available(logist_id);

-- ENABLE RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parcels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parcel_statuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logists_available ENABLE ROW LEVEL SECURITY;

-- PROFILES POLICIES
CREATE POLICY "Profiles viewable by owner or admin" ON public.profiles
  FOR SELECT USING (
    auth.uid() = id OR 
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Profiles updatable by owner" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admin can insert profiles" ON public.profiles
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- PARCELS POLICIES
CREATE POLICY "Parcels viewable by owner, logist or admin" ON public.parcels
  FOR SELECT USING (
    auth.uid() = client_id OR 
    auth.uid() = logist_id OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Clients can create parcels" ON public.parcels
  FOR INSERT WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Parcels updatable by admin" ON public.parcels
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Logist can update assigned parcels" ON public.parcels
  FOR UPDATE USING (
    auth.uid() = logist_id AND status IN ('ASSIGNED', 'RECEIVED')
  );

CREATE POLICY "Client can update own parcels" ON public.parcels
  FOR UPDATE USING (
    auth.uid() = client_id AND status IN ('CREATED', 'SHIPPED')
  );

CREATE POLICY "Client can delete own created parcels" ON public.parcels
  FOR DELETE USING (auth.uid() = client_id AND status = 'CREATED');

-- PARCEL_STATUSES POLICIES
CREATE POLICY "Status history viewable by parcel participants" ON public.parcel_statuses
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.parcels WHERE id = parcel_id AND 
      (client_id = auth.uid() OR logist_id = auth.uid())) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Users can insert status changes" ON public.parcel_statuses
  FOR INSERT WITH CHECK (auth.uid() = changed_by_id);

-- UPLOADS POLICIES
CREATE POLICY "Uploads viewable by parcel participants or admin" ON public.uploads
  FOR SELECT USING (
    auth.uid() = uploaded_by_id OR
    EXISTS (SELECT 1 FROM public.parcels WHERE id = parcel_id AND 
      (client_id = auth.uid() OR logist_id = auth.uid())) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Users can upload files" ON public.uploads
  FOR INSERT WITH CHECK (auth.uid() = uploaded_by_id);

CREATE POLICY "Users can delete own uploads" ON public.uploads
  FOR DELETE USING (auth.uid() = uploaded_by_id);

-- NOTIFICATIONS POLICIES
CREATE POLICY "Users see own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admin can create notifications" ON public.notifications
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') OR
    auth.uid() IS NOT NULL
  );

-- LOGISTS_AVAILABLE POLICIES
CREATE POLICY "Everyone can view active logists" ON public.logists_available
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admin can manage logists_available" ON public.logists_available
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- FUNCTION: Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role, full_name)
  VALUES (
    NEW.id, 
    NEW.email, 
    COALESCE(NEW.raw_user_meta_data->>'role', 'client'),
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$$;

-- TRIGGER: Create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- FUNCTION: Update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- TRIGGERS: Auto-update timestamps
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_parcels_updated_at
  BEFORE UPDATE ON public.parcels
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ENABLE REALTIME
ALTER PUBLICATION supabase_realtime ADD TABLE public.parcels;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- STORAGE BUCKET
INSERT INTO storage.buckets (id, name, public) VALUES ('parcel-uploads', 'parcel-uploads', false);

-- STORAGE POLICIES
CREATE POLICY "Users can upload to parcel-uploads" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'parcel-uploads' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can view own uploads" ON storage.objects
  FOR SELECT USING (bucket_id = 'parcel-uploads' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete own uploads" ON storage.objects
  FOR DELETE USING (bucket_id = 'parcel-uploads' AND auth.uid()::text = (storage.foldername(name))[1]);