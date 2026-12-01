// Cliente de Supabase del proyecto académico.
// La URL y la clave publicable las entrega el Worker en /config.js desde sus variables:
// no se guardan en el repositorio. La clave publicable es pública por diseño; la
// protección de los datos depende de Supabase Auth y de las políticas RLS de la base.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.1/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './env.js';

export const configured = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const supabase = configured
    ? createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    })
    : null;
