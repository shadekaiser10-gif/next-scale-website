const json = (statusCode, data) => ({statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store'},body:JSON.stringify(data)});
const trim = (v, max) => typeof v === 'string' ? v.trim().slice(0,max) : '';
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405,{error:'Method not allowed'});
  if ((event.body||'').length > 12000) return json(413,{error:'Request too large'});
  const origin = event.headers.origin || event.headers.Origin;
  if (origin && !['https://nextscalemarketing.org', 'https://www.nextscalemarketing.org', 'https://nextscalemarketing.netlify.app'].includes(origin)) return json(403,{error:'Invalid origin'});
  let body;
  try { body=JSON.parse(event.body||'{}'); } catch { return json(400,{error:'Invalid form data'}); }
  if (body.website_confirm) return json(200,{ok:true}); // bot honeypot
  const full_name=trim(body.full_name,120), email=trim(body.email,254), phone=trim(body.phone,40), business_name=trim(body.business_name,160), industry=trim(body.industry,100), social_link=trim(body.social_link,500), ad_budget=trim(body.ad_budget,60);
  if (![full_name,email,phone,business_name,industry,social_link].every(Boolean) || !body.consent) return json(400,{error:'Please complete all required fields and consent.'});
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400,{error:'Enter a valid email address.'});
  if (!/^[+\d\s().-]{7,40}$/.test(phone)) return json(400,{error:'Enter a valid phone number.'});
  try { const u=new URL(social_link); if (u.protocol!=='https:' && u.protocol!=='http:') throw new Error(); } catch { return json(400,{error:'Enter a valid business URL.'}); }
  const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) { console.error('Supabase environment variables missing'); return json(503,{error:'Form is temporarily unavailable. Please try again later.'}); }
  try {
    const res=await fetch(`${url.replace(/\/$/,'')}/rest/v1/leads`,{method:'POST',headers:{'apikey':key,'Authorization':`Bearer ${key}`,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify({full_name,email,phone,business_name,industry,social_link,ad_budget,booking_status:'pending'})});
    if(!res.ok){ console.error('Supabase insert failed',res.status, (await res.text()).slice(0,500));return json(502,{error:'Could not save your information. Please try again.'}); }
    
try {
  const resendKey = process.env.RESEND_API_KEY;

  if (!resendKey) {
    console.error('RESEND_API_KEY is missing');
  } else {
    const emailResponse = await fetch(
      'https://api.resend.com/emails',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: 'Next Scale <leads@nextscalemarketing.org>',
          to: ['shade@nextscalemarketing.org'],
          subject: `New Next Scale Lead: ${business_name}`,
          text: [
            `Name: ${full_name}`,
            `Email: ${email}`,
            `Phone: ${phone}`,
            `Business: ${business_name}`,
            `Industry: ${industry}`,
            `Social Profile: ${social_link}`,
            `Ad Budget: ${body.ad_budget || 'Not provided'}`
          ].join('\n')
        })
      }
    );

    if (!emailResponse.ok) {
      console.error(
        'Resend notification failed',
        emailResponse.status,
        (await emailResponse.text()).slice(0, 500)
      );
    }
  }
} catch (emailError) {
  console.error('Email notification error', emailError.message);
}

    return json(200,{ok:true});
  } catch(err) { console.error('Lead submission failed',err.message);return json(502,{error:'Connection error. Please try again.'}); }
};
