/**
 * Pemantau Supabase (opsional).
 * Memanggil database sekali sehari dan mengirim email bila gagal.
 *
 * Pasang:
 * 1. Jalankan sql/ping.sql di Supabase.
 * 2. script.google.com > Proyek baru > tempel file ini.
 * 3. Project Settings > Script Properties, tambahkan:
 *    SUPABASE_URL dan SUPABASE_ANON_KEY (kunci anon/publishable).
 * 4. Pilih fungsi pasangJadwal > Run > izinkan akses.
 */
function cekSupabase() {
  var p = PropertiesService.getScriptProperties();
  var url = p.getProperty('SUPABASE_URL');
  var kunci = p.getProperty('SUPABASE_ANON_KEY');
  if (!url || !kunci) throw new Error('Isi dulu Script Properties');

  var pesan = '';
  try {
    var r = UrlFetchApp.fetch(url.replace(/\/$/, '') + '/rest/v1/rpc/kk_ping', {
      method: 'post',
      contentType: 'application/json',
      payload: '{}',
      headers: { apikey: kunci },
      muteHttpExceptions: true
    });
    if (r.getResponseCode() !== 200) pesan = 'Status ' + r.getResponseCode() + ': ' + r.getContentText();
  } catch (e) {
    pesan = String(e);
  }

  if (pesan) {
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Dompet Keluarga: Supabase bermasalah', pesan);
  }
  console.log(pesan || 'OK');
}

function pasangJadwal() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'cekSupabase') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('cekSupabase').timeBased().everyDays(1).atHour(7).create();
  cekSupabase();
}
