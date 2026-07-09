-- Hubly Pro - Módulo Barbearia: SaaS Multi-tenant Database Schema
-- Supabase PostgreSQL with Row Level Security (RLS)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================================
-- 1. TABLE DEFINITIONS
-- =========================================================================

-- Tenants (Barbearias / Empresas Assinantes)
CREATE TABLE public.tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome_fantasia TEXT NOT NULL,
    razao_social TEXT NOT NULL,
    cnpj TEXT UNIQUE NOT NULL,
    status_assinatura TEXT NOT NULL CHECK (status_assinatura IN ('ativo', 'inadimplente', 'cancelado', 'trial')),
    plano TEXT NOT NULL CHECK (plano IN ('bronze', 'prata', 'ouro')),
    data_criacao TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Users Profile (Linked to Supabase Auth.users)
CREATE TABLE public.users (
    id UUID PRIMARY KEY, -- Maps 1:1 with auth.users(id)
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE SET NULL, -- Nullable for Superadmins or standalone clients
    role TEXT NOT NULL CHECK (role IN ('superadmin', 'tenant_admin', 'barber', 'client')),
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    telefone TEXT,
    data_criacao TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Services (Serviços oferecidos por cada tenant)
CREATE TABLE public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    preco NUMERIC(10, 2) NOT NULL CHECK (preco >= 0.00),
    duracao_minutos INTEGER NOT NULL CHECK (duracao_minutos > 0),
    data_criacao TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Appointments (Agendamentos)
CREATE TABLE public.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    barber_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
    data_hora TIMESTAMP WITH TIME ZONE NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pendente', 'confirmado', 'concluido', 'cancelado')),
    data_criacao TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 2. HELPER FUNCTIONS
-- =========================================================================

-- Fast lookup functions to fetch session user's role and tenant_id
-- These functions use SECURITY DEFINER to query the public.users table securely.
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS text AS $$
    SELECT role FROM public.users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.get_user_tenant_id()
RETURNS uuid AS $$
    SELECT tenant_id FROM public.users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- =========================================================================
-- 3. ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

-- Enable RLS on all tables
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- --- TENANTS POLICIES ---
-- Superadmin can manage everything
CREATE POLICY tenants_superadmin_all ON public.tenants
    FOR ALL TO authenticated
    USING (public.get_user_role() = 'superadmin');

-- Tenant members (tenant_admin, barber) can read their own tenant info
CREATE POLICY tenants_member_select ON public.tenants
    FOR SELECT TO authenticated
    USING (id = public.get_user_tenant_id());

-- --- USERS POLICIES ---
-- Superadmin can manage all users
CREATE POLICY users_superadmin_all ON public.users
    FOR ALL TO authenticated
    USING (public.get_user_role() = 'superadmin');

-- Any authenticated user can read/update their own profile
CREATE POLICY users_self_access ON public.users
    FOR ALL TO authenticated
    USING (id = auth.uid());

-- Tenant Admins can manage users of their own tenant
CREATE POLICY users_tenant_admin_all ON public.users
    FOR ALL TO authenticated
    USING (
        public.get_user_role() = 'tenant_admin' 
        AND tenant_id = public.get_user_tenant_id()
    );

-- Barbers can read profiles of users in their own tenant
CREATE POLICY users_barber_select ON public.users
    FOR SELECT TO authenticated
    USING (
        public.get_user_role() = 'barber' 
        AND tenant_id = public.get_user_tenant_id()
    );

-- --- SERVICES POLICIES ---
-- Superadmin access
CREATE POLICY services_superadmin_all ON public.services
    FOR ALL TO authenticated
    USING (public.get_user_role() = 'superadmin');

-- Tenant Admin full access for their tenant services
CREATE POLICY services_tenant_admin_all ON public.services
    FOR ALL TO authenticated
    USING (
        public.get_user_role() = 'tenant_admin' 
        AND tenant_id = public.get_user_tenant_id()
    );

-- Barbers and Clients can read services of their tenant
CREATE POLICY services_member_select ON public.services
    FOR SELECT TO authenticated
    USING (tenant_id = public.get_user_tenant_id());

-- --- APPOINTMENTS POLICIES (REQUIRED RLS EXAMPLE) ---
-- 1. Superadmin can perform ANY action (READ, INSERT, UPDATE, DELETE)
CREATE POLICY appointments_superadmin_all ON public.appointments
    FOR ALL TO authenticated
    USING (public.get_user_role() = 'superadmin');

-- 2. Tenant Admins & Barbers can interact with appointments in their own tenant
CREATE POLICY appointments_tenant_staff_all ON public.appointments
    FOR ALL TO authenticated
    USING (
        public.get_user_role() IN ('tenant_admin', 'barber') 
        AND tenant_id = public.get_user_tenant_id()
    )
    WITH CHECK (
        public.get_user_role() IN ('tenant_admin', 'barber') 
        AND tenant_id = public.get_user_tenant_id()
    );

-- 3. Clients can interact with their own appointments
CREATE POLICY appointments_client_all ON public.appointments
    FOR ALL TO authenticated
    USING (
        public.get_user_role() = 'client' 
        AND client_id = auth.uid()
    )
    WITH CHECK (
        public.get_user_role() = 'client' 
        AND client_id = auth.uid()
    );

-- =========================================================================
-- 4. AUTH SYNC TRIGGER
-- =========================================================================

-- Trigger function to automatically create a user profile in public.users 
-- when a new user signs up via Supabase Authentication.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.users (id, nome, email, role, telefone, tenant_id)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'nome', 'Novo Usuário'),
        new.email,
        COALESCE(new.raw_user_meta_data->>'role', 'client'),
        new.raw_user_meta_data->>'telefone',
        (new.raw_user_meta_data->>'tenant_id')::uuid
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger definition
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =========================================================================
-- 5. PERFORMANCE INDEXES
-- =========================================================================
CREATE INDEX idx_users_tenant ON public.users(tenant_id);
CREATE INDEX idx_services_tenant ON public.services(tenant_id);
CREATE INDEX idx_appointments_tenant ON public.appointments(tenant_id);
CREATE INDEX idx_appointments_client ON public.appointments(client_id);
CREATE INDEX idx_appointments_barber ON public.appointments(barber_id);
CREATE INDEX idx_appointments_date ON public.appointments(data_hora);
