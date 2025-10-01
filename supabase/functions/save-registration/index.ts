import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const formData = await req.formData()
    
    // Obtener datos del formulario
    const registrationData = {
      nombre_completo: formData.get('nombreCompleto'),
      categoria: formData.get('categoria'),
      nombre_companero: formData.get('nombreCompanero') || null,
      club: formData.get('club'),
      telefono: formData.get('telefono'),
      email: formData.get('email'),
      torneo_id: formData.get('torneoId'),
      torneo_nombre: getTournamentName(formData.get('torneoId')),
      estado: 'pendiente'
    }

    // Insertar en la base de datos
    const { data, error } = await supabaseClient
      .from('tournament_registrations')
      .insert([registrationData])
      .select()

    if (error) {
      throw error
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Registro guardado exitosamente',
        data: data[0]
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: 'Error al guardar el registro: ' + error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})

function getTournamentName(tournamentId) {
  const tournaments = {
    '1': 'Torneo Apertura CUNA 2025',
    '2': 'Copa Primavera Acapulco',
    '3': 'Torneo de Verano',
    '4': 'Copa Clausura CUNA 2025'
  }
  return tournaments[tournamentId] || 'Torneo Desconocido'
}