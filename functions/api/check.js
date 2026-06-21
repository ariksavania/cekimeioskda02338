export async function onRequestGet(context) {
  const { request } = context;
  const url = new URL(request.url);
  const imei = url.searchParams.get('imei');

  if (!imei || !/^\d{15}$/.test(imei)) {
    return new Response(JSON.stringify({ error: 'Format IMEI tidak valid. Harus tepat 15 digit angka.' }), {
      status: 400,
      headers: {
        'content-type': 'application/json;charset=UTF-8'
      }
    });
  }

  const checkUrl = `https://dash.imei.info/api/check/0/?imei=${encodeURIComponent(imei)}&API_KEY=f43f0d0c-27b0-408a-abd0-585fabea6adf`;

  try {
    const response = await fetch(checkUrl, {
      headers: {
        'accept': 'application/json',
        'User-Agent': 'okhttp/4.9.2'
      }
    });

    const data = await response.json();
    
    return new Response(JSON.stringify(data), {
      status: response.status,
      headers: {
        'content-type': 'application/json;charset=UTF-8'
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Gagal terhubung ke server IMEI. Coba lagi beberapa saat lagi.' }), {
      status: 500,
      headers: {
        'content-type': 'application/json;charset=UTF-8'
      }
    });
  }
}
