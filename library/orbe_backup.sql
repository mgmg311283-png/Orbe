--
-- PostgreSQL database dump
--

\restrict 50djHpmHrsJakgvB6M8Wx8EbK39mw4Fbo9vcQ3llbblRYpz0mthfFhFQM1XNzWH

-- Dumped from database version 16.14 (7f2ba1b)
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: acct_cases; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.acct_cases (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    date date NOT NULL,
    professional_id character varying NOT NULL,
    patient_name text,
    collected_amount_ars numeric(12,2) NOT NULL,
    split_percent_override numeric(5,2),
    lab_cost_ars numeric(12,2) DEFAULT 0 NOT NULL,
    materials_cost_ars numeric(12,2) DEFAULT 0 NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.acct_cases OWNER TO neondb_owner;

--
-- Name: acct_expense; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.acct_expense (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    date date NOT NULL,
    expense_category text NOT NULL,
    vendor text,
    staff_person text,
    staff_subtype text,
    concept text NOT NULL,
    amount_ars numeric(12,2) NOT NULL,
    currency_original text DEFAULT 'ARS'::text NOT NULL,
    amount_original numeric(12,2),
    fx_official numeric(12,2),
    fx_blue numeric(12,2),
    notes text,
    tags text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.acct_expense OWNER TO neondb_owner;

--
-- Name: acct_import_logs; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.acct_import_logs (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    import_type text NOT NULL,
    file_name text NOT NULL,
    imported_rows integer DEFAULT 0 NOT NULL,
    skipped_rows integer DEFAULT 0 NOT NULL,
    error_rows integer DEFAULT 0 NOT NULL,
    details text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.acct_import_logs OWNER TO neondb_owner;

--
-- Name: acct_income; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.acct_income (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    date date NOT NULL,
    source_type text NOT NULL,
    patient_name text,
    professional_id character varying,
    counterparty text,
    concept text NOT NULL,
    amount_ars numeric(12,2) NOT NULL,
    currency_original text DEFAULT 'ARS'::text NOT NULL,
    amount_original numeric(12,2),
    fx_official numeric(12,2),
    fx_blue numeric(12,2),
    notes text,
    tags text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.acct_income OWNER TO neondb_owner;

--
-- Name: acct_professionals; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.acct_professionals (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    default_split_percent numeric(5,2) DEFAULT 50.00 NOT NULL,
    billing_mode text DEFAULT 'PERCENT'::text NOT NULL,
    fixed_amount_ars numeric(12,2),
    notes text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.acct_professionals OWNER TO neondb_owner;

--
-- Name: acct_settlement_lines; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.acct_settlement_lines (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    settlement_id character varying NOT NULL,
    case_id character varying,
    date date NOT NULL,
    patient_name text,
    collected_amount_ars numeric(12,2) NOT NULL,
    split_percent numeric(5,2) NOT NULL,
    professional_share_ars numeric(12,2) NOT NULL,
    lab_cost_ars numeric(12,2) NOT NULL,
    materials_cost_ars numeric(12,2) NOT NULL,
    net_line_ars numeric(12,2) NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.acct_settlement_lines OWNER TO neondb_owner;

--
-- Name: acct_settlements; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.acct_settlements (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    professional_id character varying NOT NULL,
    period_year integer NOT NULL,
    period_month integer NOT NULL,
    status text DEFAULT 'PENDING'::text NOT NULL,
    gross_collected_ars numeric(12,2) NOT NULL,
    professional_share_ars numeric(12,2) NOT NULL,
    lab_cost_ars numeric(12,2) NOT NULL,
    materials_cost_ars numeric(12,2) NOT NULL,
    net_to_pay_ars numeric(12,2) NOT NULL,
    clinic_retained_ars numeric(12,2) NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.acct_settlements OWNER TO neondb_owner;

--
-- Name: authorized_emails; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.authorized_emails (
    email character varying NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.authorized_emails OWNER TO neondb_owner;

--
-- Name: cases; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.cases (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    patient_id character varying NOT NULL,
    orthodontist_id character varying NOT NULL,
    treatment_type text NOT NULL,
    patient_budget_total numeric(12,2) NOT NULL,
    ortho_budget_total numeric(12,2) NOT NULL,
    payout_mode text DEFAULT 'manual'::text NOT NULL,
    start_date timestamp without time zone DEFAULT now() NOT NULL,
    end_date timestamp without time zone,
    status text DEFAULT 'open'::text NOT NULL,
    total_amount numeric(12,2)
);


ALTER TABLE public.cases OWNER TO neondb_owner;

--
-- Name: clinic_advances; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.clinic_advances (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    case_id character varying NOT NULL,
    date timestamp without time zone DEFAULT now() NOT NULL,
    beneficiary_type text NOT NULL,
    beneficiary_name text NOT NULL,
    amount numeric(12,2) NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.clinic_advances OWNER TO neondb_owner;

--
-- Name: ortho_payouts; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.ortho_payouts (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    case_id character varying NOT NULL,
    date timestamp without time zone DEFAULT now() NOT NULL,
    amount numeric(12,2) NOT NULL,
    source text DEFAULT 'manual'::text NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.ortho_payouts OWNER TO neondb_owner;

--
-- Name: orthodontists; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.orthodontists (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    full_name text NOT NULL,
    cuit text,
    email text,
    phone text,
    active integer DEFAULT 1 NOT NULL
);


ALTER TABLE public.orthodontists OWNER TO neondb_owner;

--
-- Name: patients; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.patients (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    full_name text NOT NULL,
    dni text NOT NULL,
    email text,
    phone text,
    status text DEFAULT 'active'::text NOT NULL,
    notes text
);


ALTER TABLE public.patients OWNER TO neondb_owner;

--
-- Name: payments; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.payments (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    case_id character varying NOT NULL,
    date timestamp without time zone DEFAULT now() NOT NULL,
    amount numeric(12,2) NOT NULL,
    method text NOT NULL,
    installment_number integer,
    notes text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.payments OWNER TO neondb_owner;

--
-- Name: sessions; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.sessions (
    sid character varying NOT NULL,
    sess jsonb NOT NULL,
    expire timestamp without time zone NOT NULL
);


ALTER TABLE public.sessions OWNER TO neondb_owner;

--
-- Name: users; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.users (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    email character varying,
    first_name character varying,
    last_name character varying,
    profile_image_url character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.users OWNER TO neondb_owner;

--
-- Data for Name: acct_cases; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.acct_cases (id, date, professional_id, patient_name, collected_amount_ars, split_percent_override, lab_cost_ars, materials_cost_ars, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: acct_expense; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.acct_expense (id, date, expense_category, vendor, staff_person, staff_subtype, concept, amount_ars, currency_original, amount_original, fx_official, fx_blue, notes, tags, created_at, updated_at) FROM stdin;
5ba75bc4-46c7-4b82-b12a-480507977059	2026-01-01	OTROS	\N	\N	\N	Material dental	25000.00	ARS	\N	\N	\N	\N	\N	2026-01-01 19:43:01.058828	2026-01-01 19:43:01.058828
\.


--
-- Data for Name: acct_import_logs; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.acct_import_logs (id, import_type, file_name, imported_rows, skipped_rows, error_rows, details, created_at) FROM stdin;
\.


--
-- Data for Name: acct_income; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.acct_income (id, date, source_type, patient_name, professional_id, counterparty, concept, amount_ars, currency_original, amount_original, fx_official, fx_blue, notes, tags, created_at, updated_at) FROM stdin;
338246e6-2904-467d-bba0-daa5e05be5de	2026-01-01	PACIENTE	\N	\N	\N	Consulta ortodoncia	75000.00	ARS	\N	\N	\N	\N	\N	2026-01-01 19:42:26.536417	2026-01-01 19:42:26.536417
\.


--
-- Data for Name: acct_professionals; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.acct_professionals (id, name, active, default_split_percent, billing_mode, fixed_amount_ars, notes, created_at, updated_at) FROM stdin;
250d5560-c3d1-48e2-8525-1ea8c919deb2	Dr. Test	t	55.00	PERCENT	\N		2026-01-01 19:40:47.82511	2026-01-01 19:40:47.82511
8b3f2758-e996-4366-b27f-1c5ea08c7358	Matias Sarno	t	50.00	PERCENT	\N		2026-02-11 17:52:14.263093	2026-02-11 17:52:14.263093
\.


--
-- Data for Name: acct_settlement_lines; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.acct_settlement_lines (id, settlement_id, case_id, date, patient_name, collected_amount_ars, split_percent, professional_share_ars, lab_cost_ars, materials_cost_ars, net_line_ars, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: acct_settlements; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.acct_settlements (id, professional_id, period_year, period_month, status, gross_collected_ars, professional_share_ars, lab_cost_ars, materials_cost_ars, net_to_pay_ars, clinic_retained_ars, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: authorized_emails; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.authorized_emails (email, created_at) FROM stdin;
mgmg311283@gmail.com	2025-10-13 19:56:21.559783
guillerminagallego@gmail.com	2025-10-13 19:56:21.559783
mgambinachatgpt@gmail.com	2025-10-13 21:44:04.076741
od.guillerminagallego@gmail.com	2025-10-14 13:53:45.881388
testacct@example.com	2026-01-01 19:39:32.462035
marianogambina@gmail.com	2026-06-19 22:39:02.607185
\.


--
-- Data for Name: cases; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.cases (id, patient_id, orthodontist_id, treatment_type, patient_budget_total, ortho_budget_total, payout_mode, start_date, end_date, status, total_amount) FROM stdin;
b5ef4a7b-b8cc-4a22-ae35-3ebe4d6317a6	f8ce4755-c67e-4b44-92bb-654882f8d1fd	f7819579-2dd9-4097-8478-d0f150f52d10	Alineadores	1500.00	1000.00	manual	2025-10-11 13:08:03.390224	\N	open	\N
d5e07b7d-144f-45b6-8fa8-e718c95e0d33	f8ce4755-c67e-4b44-92bb-654882f8d1fd	f7819579-2dd9-4097-8478-d0f150f52d10	bla	2000.00	1000.00	manual	2025-10-11 13:45:39.14883	\N	open	\N
358f54ad-5ccf-4e11-b49f-d8feab0d1fcd	f8ce4755-c67e-4b44-92bb-654882f8d1fd	f7819579-2dd9-4097-8478-d0f150f52d10	adfad	1000.00	500.00	manual	2025-10-11 14:29:56.95548	\N	open	\N
b80f7dd6-46da-4b18-80d0-a4a2b5787902	fb747cdf-cd3a-413d-93ff-7ead176987fd	f7819579-2dd9-4097-8478-d0f150f52d10	Test Treatment	1000.00	500.00	manual	2025-10-13 20:16:57.560839	\N	open	1000.00
0b8cd3ea-5dea-413c-a75e-23eea94dfdf2	2ac42200-1f8d-484c-9dff-6ad5b3308918	f7819579-2dd9-4097-8478-d0f150f52d10	Alineadores Invisalign Moderate	3748.00	2791.00	manual	2025-10-14 14:00:13.587334	\N	open	3748.00
44f4dd1e-3a52-41d5-8a51-6184379eef55	f83b21a2-5d90-4db2-95a4-3c4d06ba76de	f7819579-2dd9-4097-8478-d0f150f52d10	Alineadores Invisalign Moderate	3700.00	2791.00	manual	2025-10-14 14:09:06.360188	\N	open	3700.00
e71e84df-b678-4d93-88e0-9c989899ed13	20002dd9-ec24-43a7-81b5-2036ea9eeb81	f7819579-2dd9-4097-8478-d0f150f52d10	Ortopedia Niños Confort	1500.00	1000.00	manual	2025-10-14 14:35:36.487598	\N	open	1500.00
51e896f9-afa4-4b41-a1f0-ee5f552a527e	886e21c9-4e07-44cd-bd56-39b934d85535	f7819579-2dd9-4097-8478-d0f150f52d10	Tratamiento Ortopedia niños “Confort”	1350.00	1000.00	manual	2025-10-14 14:48:27.955425	\N	open	1350.00
48d743a3-eaab-4a5f-9ff0-c60a1125551b	47f6275d-84fa-4912-a48f-a84863eb15eb	f7819579-2dd9-4097-8478-d0f150f52d10	RMR * Disyuntor	1250.00	1000.00	manual	2025-10-23 15:07:04.988307	\N	open	1250.00
5e06bee6-f211-4e30-94a0-d20a4d341843	a840fcb4-c5ae-4517-a2bc-10e87df0364a	f7819579-2dd9-4097-8478-d0f150f52d10	Alineadores Invisalign Compresive	4300.00	3663.00	manual	2025-10-23 17:07:09.248459	\N	open	4300.00
3a967043-c46e-4703-8f37-e1a0318212e4	f15f8a37-883b-4573-b66d-0befd61a971b	f7819579-2dd9-4097-8478-d0f150f52d10	Alineadores Invisalign Compresive	4900.00	3727.00	manual	2025-11-18 12:23:01.713987	\N	open	4900.00
95a5154e-1343-4190-b30c-8d88b69f9b9f	4b460904-9c73-4b8d-aaca-4d00f6db65ca	0dbc7723-9f08-45db-a057-3321ed04eef3	Alineadores Invisalign Compresive	3700.00	2912.00	manual	2026-02-20 12:39:07.042759	\N	open	3700.00
1a5264c0-0bb3-48b7-a4cf-457e1a2d8d1f	47c1cc25-c0b7-4a86-9a7a-a398fe40c5b1	0dbc7723-9f08-45db-a057-3321ed04eef3	Alineadores Invisalign Compresive	3700.00	2912.00	manual	2026-02-20 12:40:18.669505	\N	open	3700.00
955f3464-283a-4068-ae22-4cd8462d92e1	ec87ecca-7989-42b5-a989-c45061f11157	0dbc7723-9f08-45db-a057-3321ed04eef3	Ortopedia Niños Confort	1250.00	700.00	manual	2026-02-20 14:15:46.238001	\N	open	1250.00
ef1e8aac-62d2-4c21-b623-9cdb64652643	9561b877-1ff4-4ffc-a51c-b125ec112a3f	0dbc7723-9f08-45db-a057-3321ed04eef3	Tratamiento Ortopedia niños “Confort”	1250.00	700.00	manual	2026-02-20 14:16:13.796133	\N	open	1250.00
88747b38-abb9-44c8-8396-490034002d37	b008b116-c292-4699-801a-3fdcb5e9919f	0dbc7723-9f08-45db-a057-3321ed04eef3	Tratamiento Ortopedia niños “Confort”	1250.00	700.00	manual	2026-02-20 14:16:49.449115	\N	open	1250.00
bfec20c6-d88a-4b7c-a3a3-e691f4215f77	a27e4cbd-25b8-4716-a3df-ab3f98419160	0dbc7723-9f08-45db-a057-3321ed04eef3	Alineadores Invisalign Compresive	3700.00	1912.00	manual	2026-03-09 13:36:44.043767	\N	open	3700.00
293d0e9f-1341-4f8b-80bd-7abb1fca67c0	c5755e5a-247e-47a6-aec4-e1fb226921d6	0dbc7723-9f08-45db-a057-3321ed04eef3	Alineadores Invisalign Compresive	3700.00	2912.00	manual	2026-03-31 12:33:59.849043	\N	open	3700.00
028e33d6-4bd3-4bc2-92f2-6b0ee83ad927	a8aabced-2530-4532-a095-b5ba4732e4b0	0dbc7723-9f08-45db-a057-3321ed04eef3	Alineadores Invisalign Compresive	3700.00	2912.00	manual	2026-03-31 12:49:01.784403	\N	open	3700.00
2cb1380c-34a9-4a8d-af43-bffd294a10bb	441f65f2-e564-4ead-bcb7-2198b4050da3	0dbc7723-9f08-45db-a057-3321ed04eef3	Alineadores Invisalign Compresive	3700.00	2912.00	manual	2026-03-31 12:50:07.446084	\N	open	3700.00
f6f20bc6-da90-4f86-b923-9d47c859a402	0d4e2cd7-f6b4-4bfb-8db9-9643f76920c3	f7819579-2dd9-4097-8478-d0f150f52d10	Alineadores Invisalign Compresive	4500.00	3663.00	manual	2026-04-21 12:25:42.361923	\N	open	4500.00
504b1f9c-9f82-40fa-9375-a266ea8243dd	302715ee-9305-4614-8e1a-0a0badfe2bcc	0dbc7723-9f08-45db-a057-3321ed04eef3	Alineadores Invisalign Compresive	3460.00	2760.00	manual	2026-07-01 15:51:01.958388	\N	open	3460.00
\.


--
-- Data for Name: clinic_advances; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.clinic_advances (id, case_id, date, beneficiary_type, beneficiary_name, amount, notes, created_at) FROM stdin;
\.


--
-- Data for Name: ortho_payouts; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.ortho_payouts (id, case_id, date, amount, source, notes, created_at) FROM stdin;
ce3a28a1-d0d8-4ffe-8478-ae9a44a8f100	0b8cd3ea-5dea-413c-a75e-23eea94dfdf2	2025-10-14 14:02:06.847918	500.00	manual	\N	2025-10-14 14:02:06.847918
5f125c76-37d2-4a41-805a-345dfda67e3c	0b8cd3ea-5dea-413c-a75e-23eea94dfdf2	2025-10-14 14:02:15.808275	1000.00	manual	\N	2025-10-14 14:02:15.808275
fecf8312-9e7c-4bfd-a56c-1298a93bdcfc	44f4dd1e-3a52-41d5-8a51-6184379eef55	2025-10-14 14:12:08.974166	500.00	manual	\N	2025-10-14 14:12:08.974166
6bc1e9f4-2635-4e24-9b5e-5c6adc3e20ed	44f4dd1e-3a52-41d5-8a51-6184379eef55	2025-10-14 14:25:33.756532	500.00	manual	\N	2025-10-14 14:25:33.756532
5ae66a95-88c5-40d2-b619-cf2c948d0cfa	44f4dd1e-3a52-41d5-8a51-6184379eef55	2025-10-14 14:26:01.452847	1573.00	manual	\N	2025-10-14 14:26:01.452847
cda4082d-82f5-4315-93c0-23e76d713816	e71e84df-b678-4d93-88e0-9c989899ed13	2025-10-14 14:36:00.614984	1000.00	manual	\N	2025-10-14 14:36:00.614984
8f03c378-3330-403f-bd8f-2b95c8fff2f8	358f54ad-5ccf-4e11-b49f-d8feab0d1fcd	2025-10-22 17:56:22.556216	200.00	manual	\N	2025-10-22 17:56:22.556216
6626044d-7031-4182-97ef-97275308ec9f	0b8cd3ea-5dea-413c-a75e-23eea94dfdf2	2025-11-06 14:26:20.883507	750.00	manual	3era cuota	2025-11-06 14:26:20.883507
de5686e7-e33b-4bca-ab3e-ef491cf7a371	44f4dd1e-3a52-41d5-8a51-6184379eef55	2025-11-13 00:00:00	220.00	manual	\N	2025-11-13 18:11:53.104594
cec828ac-cfdd-4e36-9f05-7ecee5dabd1f	3a967043-c46e-4703-8f37-e1a0318212e4	2025-11-17 00:00:00	2327.00	manual	\N	2025-11-18 12:34:57.215361
c085f52d-4cc2-49b3-9c6a-3c7a3a2b0de5	3a967043-c46e-4703-8f37-e1a0318212e4	2025-11-20 00:00:00	1400.00	manual	\N	2025-11-20 12:54:14.176036
0ca18321-face-423b-8c26-de0239be172b	5e06bee6-f211-4e30-94a0-d20a4d341843	2026-01-07 00:00:00	2000.00	manual	\N	2026-01-07 13:26:29.777125
267bf545-0130-4068-8a8b-c06c045aefa4	48d743a3-eaab-4a5f-9ff0-c60a1125551b	2026-01-07 00:00:00	1000.00	manual	\N	2026-01-07 13:26:45.78532
2ef05e7d-ea67-4b94-8dcc-2f0a3332344c	51e896f9-afa4-4b41-a1f0-ee5f552a527e	2026-01-07 00:00:00	1000.00	manual	\N	2026-01-07 13:27:02.215377
7a3707e9-0797-461a-b5ff-b2de83734d07	95a5154e-1343-4190-b30c-8d88b69f9b9f	2026-04-20 00:00:00	700.00	manual	\N	2026-04-20 14:16:06.425778
5fde7c53-d8e0-4663-b999-1f3733827d65	ef1e8aac-62d2-4c21-b623-9cdb64652643	2026-04-20 00:00:00	650.00	manual	\N	2026-04-20 14:18:52.710833
6589e83e-0edc-4212-9465-3404d84e502c	955f3464-283a-4068-ae22-4cd8462d92e1	2026-04-20 00:00:00	650.00	manual	\N	2026-04-20 14:21:51.150215
e6bb142e-451e-4744-a8e2-231876e6328f	f6f20bc6-da90-4f86-b923-9d47c859a402	2025-10-14 00:00:00	900.00	manual	\N	2026-04-21 12:27:32.385617
d8229e81-20af-4c46-815e-fbcb4ae77016	f6f20bc6-da90-4f86-b923-9d47c859a402	2025-11-04 00:00:00	1400.00	manual	\N	2026-04-21 12:28:46.033427
1c0049c3-fbbf-4349-bb1e-4be72c577e28	f6f20bc6-da90-4f86-b923-9d47c859a402	2026-01-06 00:00:00	400.00	manual	\N	2026-04-21 12:29:52.575985
163ffe9e-81ce-4cff-9a90-cb13f5c26fa8	293d0e9f-1341-4f8b-80bd-7abb1fca67c0	2026-04-28 00:00:00	740.00	manual	Se pago en pesos 1051000$	2026-04-28 11:59:31.880525
fef6373c-2ef7-451f-ba13-c43d6197ff1f	293d0e9f-1341-4f8b-80bd-7abb1fca67c0	2026-06-03 00:00:00	740.00	manual	Se hace por medio de transferencia a dólar 1345	2026-06-02 12:05:23.28209
2a96e3d2-9b35-4ae7-a839-4e0d166b8cf9	95a5154e-1343-4190-b30c-8d88b69f9b9f	2026-06-02 00:00:00	740.00	manual	Se pago a Matías el 01/06	2026-06-02 12:07:39.091521
a3389e8d-6093-49d7-a83a-36913ace912a	95a5154e-1343-4190-b30c-8d88b69f9b9f	2026-06-03 00:00:00	780.00	manual	Pago por la segunda cuota 40U$ y el restante es la tercera cuota	2026-06-02 12:09:36.308091
a159c51b-b3f6-4439-a65f-a6638f296e24	028e33d6-4bd3-4bc2-92f2-6b0ee83ad927	2026-06-04 00:00:00	740.00	manual	1062000	2026-06-04 17:41:11.001483
297b8fe0-2f3e-4938-8830-062c57ce0551	2cb1380c-34a9-4a8d-af43-bffd294a10bb	2026-06-09 00:00:00	600.00	manual	Efectivo	2026-06-09 11:45:22.831305
3f6f1e2d-087a-4c07-bb85-b3c86c09baa2	2cb1380c-34a9-4a8d-af43-bffd294a10bb	2026-06-09 00:00:00	158.00	manual	En pesos = 222530$	2026-06-09 17:30:44.55633
0b3afc6f-c7e4-43a1-abae-6ee072264172	2cb1380c-34a9-4a8d-af43-bffd294a10bb	2026-06-29 00:00:00	561.00	manual	Pago en Pesos a dolar 1500	2026-06-29 18:56:32.412514
92e145ac-ffb2-473c-8ddf-a0fa9278c824	95a5154e-1343-4190-b30c-8d88b69f9b9f	2026-06-29 00:00:00	692.00	manual	Pago en efectivo pesos a dolar 1500	2026-06-29 18:58:30.450296
\.


--
-- Data for Name: orthodontists; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.orthodontists (id, full_name, cuit, email, phone, active) FROM stdin;
f7819579-2dd9-4097-8478-d0f150f52d10	Florencia				1
0dbc7723-9f08-45db-a057-3321ed04eef3	Matias Sarno				1
\.


--
-- Data for Name: patients; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.patients (id, full_name, dni, email, phone, status, notes) FROM stdin;
f8ce4755-c67e-4b44-92bb-654882f8d1fd	Mariano Gambina	30742788	marianogambina@hotmail.com	1164606575	active	
f15f8a37-883b-4573-b66d-0befd61a971b	Juana Kohen	53236967	meferrari@navitimesa.com	1131221195	active	Paciente en tratamiento con Alineadores Invisalain.
0d4e2cd7-f6b4-4bfb-8db9-9643f76920c3	Agustín Gerardo Cano	40536035	Agustincano48@gmail.com	1139472648	active	
fb747cdf-cd3a-413d-93ff-7ead176987fd	Test Patient Delete	DNI-R5Qbft	testdelete@example.com	\N	active	\N
3da48f2c-1584-4890-9d94-0dba7f80a7b5	Test Patient Delete	DNI-DaRKLE	testdelete@example.com	\N	active	\N
2ac42200-1f8d-484c-9dff-6ad5b3308918	Osvaldo De Marco	27219121	osvaldo.demarco@gmail.com	1166093296	active	
f83b21a2-5d90-4db2-95a4-3c4d06ba76de	Juan Pedro Capece	51484527	Marips55@hotmail.com	 1132092476	active	
20002dd9-ec24-43a7-81b5-2036ea9eeb81	Juana Rodriguez Cuesta	54415867	valeriachutrau@yahoo.com.ar	1168442232	active	
b008b116-c292-4699-801a-3fdcb5e9919f	Alejo Conti Ocampo	96294070	vocampo@tenaris.com	1124752985	active	
9561b877-1ff4-4ffc-a51c-b125ec112a3f	Eva Conti	96294064	vocampo@tenaris.com	1124752985	active	
ec87ecca-7989-42b5-a989-c45061f11157	Manuela Conti	96294063	vocampo@tenaris.com	1124752985	active	
a840fcb4-c5ae-4517-a2bc-10e87df0364a	Marcela Villarroel	54906562	mabel_c22@hotmail.com	1161690093	active	
47f6275d-84fa-4912-a48f-a84863eb15eb	Miguel Villarroel	57333190	mabel_c22@hotmail.com	1161690093	active	
886e21c9-4e07-44cd-bd56-39b934d85535	Bruno Gianonne	58250281	alejandroagianonne@gmail.com	1559336215	active	
4871ca85-6b72-4e9a-9d41-e65c51f75d23	Eduardo Kuri	17516098	lalokuri@hotmail.com	1163002933	active	
9f4115ed-c4fe-4453-b09b-87f908324b22	Acosta María José	96294064	acostamariaj@hotmail.com	1140910606	active	
8ac27dda-b36f-4b34-be70-6ca6739db3ea	Matías Nahuel Vitale	34108715	mati.vitale89@gmail.com	+54 9 11 7115-5553	active	
a8aabced-2530-4532-a095-b5ba4732e4b0	Jorge Jacobo Jabbaz	20205773	jacojabbaz@gmail.com	+54 9 11 3229-7390	active	
441f65f2-e564-4ead-bcb7-2198b4050da3	Fabián Portmann	20546360	fabiportmann@gmail.com	+54 9 11 2158-2522	active	
47c1cc25-c0b7-4a86-9a7a-a398fe40c5b1	Portmann Federico	49929944	weibel.alejandra@gmail.com	+54 9 11 3198-2372	active	
4b460904-9c73-4b8d-aaca-4d00f6db65ca	Weibel Maria alejandra	23160516	weibel.alejandra@gmail.com	+54 9 11 3198-2372	active	
5a68bb39-079e-45d6-a307-61ed1cab1fbf	Aquino Ruiz Lucila 	40006487	lucila.aquinoruiz@gmail.com	+54 9 11 2473-0119	active	Paciente de Maxi
a27e4cbd-25b8-4716-a3df-ab3f98419160	Juan Daniel Unzueta Fontana	31896912	daniel_uf@hotmail.com	11 6144-8317	active	
c5755e5a-247e-47a6-aec4-e1fb226921d6	Luis Villasante	26523778	luisvillasante@hotmail.es	1144067860	active	
7e5f44b2-4c51-444a-bdcf-a2e9dfde1a60	De Marco Scorolli Candela	96228300	candela.demarco@gmail.com	+54 9 11 6609-3296	active	
302715ee-9305-4614-8e1a-0a0badfe2bcc	Candela De Marco	47516689	candela.demarco@gmail.com	1166093296	active	
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.payments (id, case_id, date, amount, method, installment_number, notes, created_at) FROM stdin;
3259d40d-8515-495e-ba40-c07edde0722c	b5ef4a7b-b8cc-4a22-ae35-3ebe4d6317a6	2025-10-11 13:41:57.280018	500.00	cash	\N	\N	2025-10-13 17:32:49.805874
151f4fe7-eb5b-404d-aed3-94fcc9dfc153	b5ef4a7b-b8cc-4a22-ae35-3ebe4d6317a6	2025-10-11 13:42:21.632421	500.00	cash	\N	\N	2025-10-13 17:32:49.805874
87119e1d-6b9c-41c8-a31d-46a40b91dc9b	d5e07b7d-144f-45b6-8fa8-e718c95e0d33	2025-10-11 13:46:03.273818	100.00	cash	\N	\N	2025-10-13 17:32:49.805874
de441ae9-5e0a-4d86-831b-92ed387a129d	358f54ad-5ccf-4e11-b49f-d8feab0d1fcd	2025-10-11 14:30:40.4136	100.00	cash	\N	\N	2025-10-13 17:32:49.805874
c80f960b-bc1f-42fc-ad0d-d5503a6dba9d	358f54ad-5ccf-4e11-b49f-d8feab0d1fcd	2025-10-11 14:31:07.109288	1.00	cash	\N	\N	2025-10-13 17:32:49.805874
683e12e8-8cf4-485f-a01e-43f95683ec7c	358f54ad-5ccf-4e11-b49f-d8feab0d1fcd	2025-10-11 14:31:50.075725	1.00	cash	\N	\N	2025-10-13 17:32:49.805874
a0561d6d-75e3-4ff8-8bbe-155208118bbb	b80f7dd6-46da-4b18-80d0-a4a2b5787902	2025-10-13 20:16:57.663128	100.00	cash	\N	\N	2025-10-13 20:16:57.663128
1b6e6337-c44b-427f-a712-fcff90d97f16	0b8cd3ea-5dea-413c-a75e-23eea94dfdf2	2025-10-14 14:01:29.417591	750.00	transfer	\N	\N	2025-10-14 14:01:29.417591
063a20fb-98d4-4616-84b4-d042dfaca88d	0b8cd3ea-5dea-413c-a75e-23eea94dfdf2	2025-10-14 14:01:37.321885	750.00	transfer	\N	\N	2025-10-14 14:01:37.321885
0e0cd28f-3fb0-4a96-8ac5-e0b59d5758ef	44f4dd1e-3a52-41d5-8a51-6184379eef55	2025-10-14 14:09:33.216772	740.00	transfer	\N	\N	2025-10-14 14:09:33.216772
34b3e2a6-351e-45f4-9c4d-aa4c03a324fc	44f4dd1e-3a52-41d5-8a51-6184379eef55	2025-10-14 14:09:48.059816	740.00	transfer	\N	\N	2025-10-14 14:09:48.059816
8080f6e5-6594-4864-bf74-7c949a8994c7	e71e84df-b678-4d93-88e0-9c989899ed13	2025-10-14 14:35:51.96618	1500.00	cash	\N	\N	2025-10-14 14:35:51.96618
5810e628-083a-46ed-979c-4f62e6042f4a	44f4dd1e-3a52-41d5-8a51-6184379eef55	2025-10-15 11:54:11.138774	740.00	transfer	\N	\N	2025-10-15 11:54:11.138774
b38c7011-c1c0-47f2-b113-43ba6383ea20	358f54ad-5ccf-4e11-b49f-d8feab0d1fcd	2025-10-22 17:56:07.570602	500.00	cash	\N	\N	2025-10-22 17:56:07.570602
1ae08913-336a-4e38-93d7-632a1a036354	44f4dd1e-3a52-41d5-8a51-6184379eef55	2025-10-23 15:05:37.329135	740.00	transfer	\N	\N	2025-10-23 15:05:37.329135
1c6572e5-494d-4ef5-8067-902e7039fc1e	0b8cd3ea-5dea-413c-a75e-23eea94dfdf2	2025-11-04 15:13:28.266567	750.00	transfer	\N	\N	2025-11-04 15:13:28.266567
b15fcb87-b8a1-422a-bcf2-e501efc0725a	358f54ad-5ccf-4e11-b49f-d8feab0d1fcd	2025-11-10 13:27:55.67921	100.00	cash	\N	\N	2025-11-10 13:27:55.67921
076bcd27-e4a4-4448-9f6a-77ac82adcaca	3a967043-c46e-4703-8f37-e1a0318212e4	2025-05-15 00:00:00	980.00	cash	\N	\N	2025-11-18 12:23:43.525733
71cb70fc-be2e-4260-8b5d-0618a49d0895	3a967043-c46e-4703-8f37-e1a0318212e4	2025-09-23 00:00:00	980.00	cash	\N	\N	2025-11-18 12:24:12.607009
55425041-246d-4d8f-b360-21c73e89cab0	3a967043-c46e-4703-8f37-e1a0318212e4	2025-11-17 00:00:00	980.00	transfer	\N	\N	2025-11-18 12:26:41.434377
1eea7257-fae0-4515-a611-d11a9dc163ce	3a967043-c46e-4703-8f37-e1a0318212e4	2025-11-17 00:00:00	980.00	transfer	\N	\N	2025-11-18 12:27:02.663447
97614860-5c49-4cbc-9dc4-9d4125d7c257	44f4dd1e-3a52-41d5-8a51-6184379eef55	2025-11-27 00:00:00	740.00	transfer	\N	\N	2025-11-27 16:39:35.282265
7b2665ff-1b35-49ed-9975-ab638f660218	48d743a3-eaab-4a5f-9ff0-c60a1125551b	2025-11-27 00:00:00	1050.00	cash	\N	\N	2025-11-27 20:16:04.444752
d8898268-6f34-4853-b82a-aad34277f069	5e06bee6-f211-4e30-94a0-d20a4d341843	2025-11-27 00:00:00	500.00	cash	\N	\N	2025-11-27 20:17:01.888206
bfec3241-d6ba-42f9-a319-d2dd3fbda1c2	0b8cd3ea-5dea-413c-a75e-23eea94dfdf2	2025-12-09 00:00:00	750.00	transfer	\N	\N	2025-12-09 12:33:37.545222
d821b7f1-7b79-44ea-ba1c-78f9b7fb621c	5e06bee6-f211-4e30-94a0-d20a4d341843	2025-12-09 00:00:00	500.00	cash	\N	\N	2025-12-09 20:55:28.516108
4380f383-2f03-4bd6-8e4a-843de581cfd6	51e896f9-afa4-4b41-a1f0-ee5f552a527e	2025-12-12 00:00:00	1350.00	transfer	\N	\N	2025-12-12 16:32:05.346883
cd38c005-df8a-4ccf-ac12-3d73c433dd32	5e06bee6-f211-4e30-94a0-d20a4d341843	2025-12-16 00:00:00	500.00	transfer	\N	\N	2025-12-16 19:00:18.300687
fac21462-01fc-47d0-a088-681113eb4de4	5e06bee6-f211-4e30-94a0-d20a4d341843	2025-12-17 00:00:00	500.00	transfer	\N	\N	2025-12-17 14:05:42.258681
58274165-4216-42a8-b111-bf14535fcbd9	5e06bee6-f211-4e30-94a0-d20a4d341843	2026-02-05 00:00:00	800.00	cash	\N	\N	2026-02-05 17:23:57.772398
353b0b60-cb86-42d5-98de-ff121e285d15	48d743a3-eaab-4a5f-9ff0-c60a1125551b	2026-02-05 00:00:00	200.00	cash	\N	\N	2026-02-05 17:24:20.661634
1e9b4003-88a4-4e89-8eb7-5a8301b79472	0b8cd3ea-5dea-413c-a75e-23eea94dfdf2	2026-03-02 00:00:00	748.00	transfer	\N	\N	2026-03-02 17:43:15.432856
dfd6fd22-80a7-4980-98f1-1d444ad6ad1d	3a967043-c46e-4703-8f37-e1a0318212e4	2026-03-10 00:00:00	24.64	transfer	\N	\N	2026-03-10 21:43:45.424299
ef362ce1-47a6-4ff3-b5c8-a2aa012cd218	3a967043-c46e-4703-8f37-e1a0318212e4	2026-03-17 00:00:00	955.00	cash	\N	\N	2026-03-17 20:08:48.248515
53216f24-94d3-41e6-9df8-56cd4c25b5a5	95a5154e-1343-4190-b30c-8d88b69f9b9f	2026-03-19 00:00:00	740.00	cash	\N	\N	2026-03-31 12:30:22.876523
64253670-ebd9-4a59-a0c8-e04d3d73f793	ef1e8aac-62d2-4c21-b623-9cdb64652643	2026-04-17 00:00:00	1250.00	transfer	\N	\N	2026-04-20 11:59:43.655232
fec2c5cb-979d-4b50-84c4-16b6b0d52dc4	955f3464-283a-4068-ae22-4cd8462d92e1	2026-04-17 00:00:00	1250.00	transfer	\N	\N	2026-04-20 12:02:17.741127
ee1de0b9-1376-4848-b4ab-3946bf5e0112	2cb1380c-34a9-4a8d-af43-bffd294a10bb	2026-03-20 00:00:00	362.00	cash	\N	\N	2026-04-20 16:09:58.74384
79972b93-5bcf-4c03-a3ab-6ab3cbfe2982	f6f20bc6-da90-4f86-b923-9d47c859a402	2025-10-14 00:00:00	900.00	cash	\N	\N	2026-04-21 12:26:47.4392
cd681cc9-a255-4eb2-ba38-ed55d18d097f	f6f20bc6-da90-4f86-b923-9d47c859a402	2025-11-04 00:00:00	900.00	cash	\N	\N	2026-04-21 12:28:08.753781
8e8febb0-26bf-41d6-a3ac-780bf6eeeb65	f6f20bc6-da90-4f86-b923-9d47c859a402	2025-12-11 00:00:00	900.00	cash	\N	\N	2026-04-21 12:29:15.712982
c1485a1b-ca05-42f4-a6f0-ea8b7f3963f2	f6f20bc6-da90-4f86-b923-9d47c859a402	2026-01-23 00:00:00	900.00	cash	\N	\N	2026-04-21 12:30:23.107314
a4f6b4c1-afb2-4a8b-b051-6d9884ed8b4a	f6f20bc6-da90-4f86-b923-9d47c859a402	2026-02-23 00:00:00	900.00	cash	\N	\N	2026-04-21 12:30:44.507992
f371db3d-34d1-42b2-97b1-fd2aa5d2858d	293d0e9f-1341-4f8b-80bd-7abb1fca67c0	2026-04-28 00:00:00	740.00	transfer	\N	\N	2026-04-28 11:58:57.089631
9b7f2a1e-4fd4-4c18-8c51-3d8fa201eb7d	95a5154e-1343-4190-b30c-8d88b69f9b9f	2026-04-29 00:00:00	740.00	cash	\N	\N	2026-04-29 12:58:39.630027
5a0dcb83-82bc-4972-98a9-7212ae23cd70	028e33d6-4bd3-4bc2-92f2-6b0ee83ad927	2026-06-01 00:00:00	740.00	cash	\N	\N	2026-06-01 16:50:03.013658
936fad8b-ec08-4696-8fbe-51122d5b559a	2cb1380c-34a9-4a8d-af43-bffd294a10bb	2026-06-03 00:00:00	220.00	cash	\N	\N	2026-06-02 12:04:07.321179
3102c66f-15f5-4f74-8980-f431e49d8325	293d0e9f-1341-4f8b-80bd-7abb1fca67c0	2026-06-03 00:00:00	740.00	transfer	\N	\N	2026-06-02 12:04:44.275951
952722d7-350a-4a7e-9974-32e464db9b7f	95a5154e-1343-4190-b30c-8d88b69f9b9f	2026-06-03 00:00:00	740.00	cash	\N	\N	2026-06-02 12:06:30.914961
3ff88cf8-8889-4a37-bf61-6141645705e0	2cb1380c-34a9-4a8d-af43-bffd294a10bb	2026-06-10 00:00:00	158.00	transfer	\N	\N	2026-06-09 17:31:36.461888
e19855a3-eccb-4b91-adef-5a2797eaf76b	2cb1380c-34a9-4a8d-af43-bffd294a10bb	2026-06-29 00:00:00	561.00	cash	\N	\N	2026-06-29 18:56:58.841643
42c7fe6f-e2e6-43f1-9205-7211c70c779e	95a5154e-1343-4190-b30c-8d88b69f9b9f	2026-06-29 00:00:00	692.00	cash	\N	\N	2026-06-29 18:58:11.833852
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.sessions (sid, sess, expire) FROM stdin;
GKPZwa4hIyRc0R5gHzLZG4JI-gbDd0pi	{"cookie": {"path": "/", "secure": true, "expires": "2026-07-06T10:24:00.430Z", "httpOnly": true, "originalMaxAge": 604800000}, "userEmail": "od.guillerminagallego@gmail.com"}	2026-07-06 21:53:16
kwhS4tDBU6Z1LsevS-9VZove1viovx7k	{"cookie": {"path": "/", "secure": true, "expires": "2026-07-06T11:45:19.693Z", "httpOnly": true, "originalMaxAge": 604800000}, "userEmail": "od.guillerminagallego@gmail.com"}	2026-07-10 21:47:43
mMB-oHBs-g2za1Ko2llb665e2neadAB0	{"cookie": {"path": "/", "secure": true, "expires": "2026-07-06T15:05:07.843Z", "httpOnly": true, "originalMaxAge": 604800000}, "userEmail": "od.guillerminagallego@gmail.com"}	2026-07-08 14:38:37
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.users (id, email, first_name, last_name, profile_image_url, created_at, updated_at) FROM stdin;
D4dliM	D4dliM@example.com	John	Doe	\N	2025-10-11 13:03:14.955737	2025-10-11 13:03:14.955737
test-user-acct-456	testacct@example.com	Test	User	\N	2026-01-01 19:38:50.699364	2026-01-01 19:41:51.459
beC4zH	testt2bnU6@example.com	Test	User	\N	2025-10-11 13:52:11.273389	2025-10-11 13:52:11.273389
xj1MW1	testSOTZrB@example.com	Test	User	\N	2025-10-11 13:55:47.016318	2025-10-11 13:55:47.016318
IiWwAc	test7_HZu7@example.com	Test	User	\N	2025-10-11 14:03:54.207331	2025-10-11 14:03:54.207331
YKWg8Y	testLU4xFh@example.com	Test	User	\N	2025-10-11 14:15:35.698797	2025-10-11 14:15:35.698797
iRolDL	testGc-hUS@example.com	Test	User	\N	2025-10-11 14:20:55.582519	2025-10-11 14:20:55.582519
tKTpAg	testUkbqi0@example.com	Test	User	\N	2025-10-11 14:41:33.595801	2025-10-11 14:41:33.595801
hTfkjf	testQ-jpqv@example.com	Test	User	\N	2025-10-11 14:49:49.526639	2025-10-11 14:49:49.526639
-LnF_v	testNgQcaE@example.com	Test	User	\N	2025-10-11 14:54:22.59459	2025-10-11 14:54:22.59459
bkpMNk	testi-d5-z@example.com	Test	User	\N	2025-10-11 14:58:51.834918	2025-10-11 14:58:51.834918
wI1Dl8	testT3OF1E@example.com	Test	User	\N	2025-10-11 15:07:46.824938	2025-10-11 15:07:46.824938
-mdx-m	test6k2MKe@example.com	Test	User	\N	2025-10-11 15:12:20.076064	2025-10-11 15:12:20.076064
cHWsGb	testfM137L@example.com	Test	User	\N	2025-10-11 15:15:28.982866	2025-10-11 15:15:28.982866
HMbB9e	testHoHJ07@example.com	Test	User	\N	2025-10-11 15:18:36.572302	2025-10-11 15:18:36.572302
fbrGdE	testo9TEWD@example.com	Test	User	\N	2025-10-11 15:22:46.689823	2025-10-11 15:22:46.689823
HLo4c_	testr--c15@example.com	Test	User	\N	2025-10-11 15:32:46.433294	2025-10-11 15:32:46.433294
Q39fQx	Q39fQx@example.com	John	Doe	\N	2025-10-13 19:16:28.447889	2025-10-13 19:16:28.447889
56lOzQ	56lOzQ@example.com	John	Doe	\N	2025-10-13 19:23:30.514403	2025-10-13 19:23:30.514403
unauthorized-user-456	unauthorized@example.com	Unauthorized	User	\N	2025-10-13 20:15:10.939083	2025-10-13 20:24:03.439
48600819	guillerminagallego@gmail.com	\N	\N	\N	2025-10-13 14:01:20.613902	2026-04-22 17:26:23.021
48607047	od.guillerminagallego@gmail.com	\N	\N	\N	2025-10-13 17:20:39.060061	2026-06-17 14:02:23.133
46372144	marianogambina@gmail.com	mgambina	chatgpt	https://lh3.googleusercontent.com/a/ACg8ocKHAhxtsJcotTVPFziXw3c3n3GLjyzmX_XzPPbk-pLlhG9m9w=s96-c	2025-10-11 13:06:09.10795	2026-06-22 13:36:28.712
42733878	mgmg311283@gmail.com	Mariano	Gambina	\N	2025-10-11 13:34:38.590038	2025-11-06 14:59:52.738
\.


--
-- Name: acct_cases acct_cases_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.acct_cases
    ADD CONSTRAINT acct_cases_pkey PRIMARY KEY (id);


--
-- Name: acct_expense acct_expense_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.acct_expense
    ADD CONSTRAINT acct_expense_pkey PRIMARY KEY (id);


--
-- Name: acct_import_logs acct_import_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.acct_import_logs
    ADD CONSTRAINT acct_import_logs_pkey PRIMARY KEY (id);


--
-- Name: acct_income acct_income_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.acct_income
    ADD CONSTRAINT acct_income_pkey PRIMARY KEY (id);


--
-- Name: acct_professionals acct_professionals_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.acct_professionals
    ADD CONSTRAINT acct_professionals_pkey PRIMARY KEY (id);


--
-- Name: acct_settlement_lines acct_settlement_lines_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.acct_settlement_lines
    ADD CONSTRAINT acct_settlement_lines_pkey PRIMARY KEY (id);


--
-- Name: acct_settlements acct_settlements_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.acct_settlements
    ADD CONSTRAINT acct_settlements_pkey PRIMARY KEY (id);


--
-- Name: authorized_emails authorized_emails_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.authorized_emails
    ADD CONSTRAINT authorized_emails_pkey PRIMARY KEY (email);


--
-- Name: cases cases_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cases
    ADD CONSTRAINT cases_pkey PRIMARY KEY (id);


--
-- Name: clinic_advances clinic_advances_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.clinic_advances
    ADD CONSTRAINT clinic_advances_pkey PRIMARY KEY (id);


--
-- Name: ortho_payouts ortho_payouts_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.ortho_payouts
    ADD CONSTRAINT ortho_payouts_pkey PRIMARY KEY (id);


--
-- Name: orthodontists orthodontists_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.orthodontists
    ADD CONSTRAINT orthodontists_pkey PRIMARY KEY (id);


--
-- Name: patients patients_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_pkey PRIMARY KEY (id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (sid);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: idx_session_expire; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE INDEX idx_session_expire ON public.sessions USING btree (expire);


--
-- Name: acct_cases acct_cases_professional_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.acct_cases
    ADD CONSTRAINT acct_cases_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES public.acct_professionals(id);


--
-- Name: acct_income acct_income_professional_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.acct_income
    ADD CONSTRAINT acct_income_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES public.acct_professionals(id);


--
-- Name: acct_settlement_lines acct_settlement_lines_case_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.acct_settlement_lines
    ADD CONSTRAINT acct_settlement_lines_case_id_fkey FOREIGN KEY (case_id) REFERENCES public.acct_cases(id);


--
-- Name: acct_settlement_lines acct_settlement_lines_settlement_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.acct_settlement_lines
    ADD CONSTRAINT acct_settlement_lines_settlement_id_fkey FOREIGN KEY (settlement_id) REFERENCES public.acct_settlements(id);


--
-- Name: acct_settlements acct_settlements_professional_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.acct_settlements
    ADD CONSTRAINT acct_settlements_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES public.acct_professionals(id);


--
-- Name: cases cases_orthodontist_id_orthodontists_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cases
    ADD CONSTRAINT cases_orthodontist_id_orthodontists_id_fk FOREIGN KEY (orthodontist_id) REFERENCES public.orthodontists(id);


--
-- Name: cases cases_patient_id_patients_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cases
    ADD CONSTRAINT cases_patient_id_patients_id_fk FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: clinic_advances clinic_advances_case_id_cases_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.clinic_advances
    ADD CONSTRAINT clinic_advances_case_id_cases_id_fk FOREIGN KEY (case_id) REFERENCES public.cases(id);


--
-- Name: ortho_payouts ortho_payouts_case_id_cases_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.ortho_payouts
    ADD CONSTRAINT ortho_payouts_case_id_cases_id_fk FOREIGN KEY (case_id) REFERENCES public.cases(id);


--
-- Name: payments payments_case_id_cases_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_case_id_cases_id_fk FOREIGN KEY (case_id) REFERENCES public.cases(id);


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO neon_superuser WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON TABLES TO neon_superuser WITH GRANT OPTION;


--
-- PostgreSQL database dump complete
--

\unrestrict 50djHpmHrsJakgvB6M8Wx8EbK39mw4Fbo9vcQ3llbblRYpz0mthfFhFQM1XNzWH

