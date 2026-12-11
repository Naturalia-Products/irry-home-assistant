(() => {
// Irry Products: Home Assistant dashboard and view strategies, and the cards they use.
// One file, no dependencies. Finds the Irry device by manufacturer and its entities by their
// fixed English names (fallback: the entity_id suffix), so area or device renames do not break it.
//   Dashboard:  strategy: { type: custom:irry-the-seven }
//   Views:      strategy: { type: custom:irry-status | custom:irry-irrigation | custom:irry-day | custom:irry-weather |
//                                 custom:irry-settings }
//   Options:    device: <device_id or name> (only that one; without it, several Irry devices get an overview and
//               subviews per device), language: it/en/de/fr/es/pt,
//               windrose: false, mini_graph: false (HACS cards are used only when installed)
// Texts: the device UI translations (src/ui/i18n) plus a few of their own, inlined by ha/build.py
// (every literal key passed to t() or K()). Names and states are always the device's own words: ESPHome
// entities carry no translation_key, so HA would show the English firmware names and states.
// Units: the device "Units" select (Auto = from the time zone), as in the device UI; HA sensor values
// are converted from whatever unit HA shows them in. Graphs keep the HA unit.

const IRRY_VERSION = '0.8.4';
const I18N = {"en":{"acc_admin":"Installer","acc_user":"User","active":"Active","all":"All","allok":"All good","applied":"Slot {slot} written to {count, plural, one {# zone} other {# zones}}","apply":"Apply to slot {slot}","aux_def":"Aux","aux_m":"Aux mode","aux_m_last":"At startup: last state","aux_m_off":"At startup: always OFF","aux_m_on":"At startup: always ON","aux_m_sync":"Synced with zones","aux_name":"Aux name","aux_tof":"Off delay (s)","aux_ton":"On delay (s)","buz":"Alarm sound","buz_from":"Quiet from","buz_h":"While an alarm is active (for example time not valid) the beeper sounds 3 short beeps every 30 s; it also beeps when a valve opens or closes. Silence, or a short press of the BOOT button, stops it until the alarm clears. Quiet hours do not apply while the time is not valid.","buz_off":"Off","buz_on":"On","buz_q":"Quiet hours","buz_to":"To","cfg":"Configuration","ch_ha_lost":"Home Assistant not connected","ch_net_lost":"Wi-Fi not connected","ch_rain_bad":"Rain: {why}","ch_time_bad":"Time not valid","ch_trial":"Network trial running","ch_wind_old":"Wind: data missing or old, watering runs","close_all":"Close all","day_list":"Day list","days":"Days","days_u":"days","dm_even":"Even","dm_every":"Every N","dm_odd":"Odd","dm_week":"Weekdays","dur":"Duration","dur_zone":"Duration per zone","e_adminpwd":"Wrong installer password","e_alt":"Altitude between {lim_alt_lo} and {lim_alt_hi} m","e_appwd":"The access point password must be {lim_appw_lo} to {lim_appw_hi} characters","e_auth":"Session expired: sign in again","e_aux":"Invalid Aux command","e_aux_ota":"Firmware update running: Aux cannot be switched now","e_aux_sync":"Aux follows the valves (Sync mode)","e_aux_zone":"Aux not available: R8 is a zone","e_auxdly":"Aux delays: on {lim_aux_on_lo} to {lim_aux_on_hi} s, off {lim_aux_off_lo} to {lim_aux_off_hi} s","e_auxlabel":"Aux name too long: up to {lim_lbl} bytes (accented letters and emoji take more than one)","e_auxmode":"Invalid Aux mode","e_bad_request":"Request not valid","e_badlogin":"Wrong user or password","e_bk_busy":"Another operation is running: try again in a moment","e_bk_crypt":"Backup encryption failed inside the device: try again, and restart the device if it happens again","e_bk_expired":"The backup is no longer available: create it again","e_bk_factory":"Not available before the first setup","e_bk_file":"Not a valid backup file","e_bk_nofile":"No backup file waiting: upload it again","e_bk_pending":"A firmware update is in progress or being verified: try again later","e_bk_prod":"The backup belongs to another product","e_bk_pwd":"Wrong password or damaged file: nothing was changed","e_bk_pwd_len":"Password must be {min} to {max} characters","e_bk_pwfmt":"The backup holds passwords in a form this firmware does not accept: nothing was changed","e_bk_ram":"Not enough free memory: restart the device and try again","e_bk_size":"File too large: not a backup","e_bk_val":"Invalid value in the backup ({it}): nothing was changed","e_bk_valves":"Some valves are open: close them first","e_bk_var":"The backup comes from another board model: nothing was changed","e_bk_ver":"Backup format not supported by this firmware","e_buzzer":"Invalid alarm sound setting (with quiet hours, start and end must differ)","e_clock":"Invalid phone time","e_clock_valid":"Time is already valid (synchronized from the network)","e_confirm":"Type FACTORY to confirm","e_csrf":"Request refused: reload the page","e_cur_req":"Enter the current password","e_curpwd":"Wrong current password","e_days":"Invalid days","e_dns1":"Invalid DNS 1","e_dns2":"Invalid DNS 2","e_dur":"Invalid duration","e_eco_nocand":"No new gateway address to accept","e_eco_nodump":"Nothing received from an Ecowitt gateway since the last restart","e_ent":"Invalid entity (e.g. sensor.rain_24h)","e_etr":"Reference between {lim_etr_lo} and {lim_etr_hi} mm","e_factory":"Device in first setup: complete the setup first","e_from":"Invalid first day for “every N days”","e_fw_busy":"Another operation is running: try again in a moment","e_fw_debug_auto":"A developer build does not install updates automatically: choose Notify or Off","e_fw_force":"This version must be confirmed in the app","e_fw_img":"Update refused: this image is not for this device","e_fw_key":"Update refused: the signature does not match this device’s key (image signed with another key, e.g. a test build, or modified after signing)","e_fw_mem":"Not enough free memory right now: try again in a minute","e_fw_min":"Update refused: this product does not accept a file older than version {min}","e_fw_none":"No update available: check again","e_fw_off":"Internet update is off","e_fw_old":"Update refused: the file has no readable firmware version","e_fw_rejected":"This version was discarded","e_fw_sig":"Update refused: the image trailer is malformed (corrupt file)","e_fw_timeout":"Update not checked in time (device busy): upload it again","e_fw_unsigned":"Update refused: unsigned image. Release builds accept only firmware signed by the manufacturer; install your own firmware over USB.","e_fw_window":"Not now: valves open, a program due within 10 minutes, or a wind pause","e_fw_write":"Update failed while writing: the device keeps the current firmware","e_generic":"Error: {err}","e_gw":"Invalid gateway","e_gw_subnet":"Gateway not in the same subnet","e_https_down":"The secure connection (HTTPS) is not active: passwords cannot be sent now. Try again in a minute; if it goes on, restart the device","e_https_required":"This change needs the secure connection: open the page with https","e_ip":"Invalid IP address","e_ip_gw":"IP and gateway are the same","e_ip_host":"IP not usable in this subnet","e_label":"Zone name too long: up to {lim_lbl} bytes (accented letters and emoji take more than one)","e_label_req":"Enter a name","e_lang":"Language not supported","e_lat":"Latitude between {lim_lat_lo} and {lim_lat_hi}","e_limit":"Program refused: more than 3 zones open at once","e_limit_at":"Program refused: {count} zones open at once (max 3) · {when} {from}–{to} · {zones}","e_locked":"Too many wrong passwords from this address: try again in {t}.","e_log_io":"The log could not be read from the device memory: try again; if it keeps failing, restart the device","e_lon":"Longitude between {lim_lon_lo} and {lim_lon_hi}","e_lost":"This page lost the device: reload it. If the browser asks to accept the certificate again, accept it; if the page does not open, check that the device is on","e_manmax":"Max manual watering: {lim_man_lo} to {lim_man_hi} minutes","e_mask":"Invalid subnet mask","e_mem":"The device is short of memory: try again in a moment","e_met":"Invalid weather settings","e_meth":"Invalid irrigation method","e_mode":"Invalid repeat mode","e_n":"Invalid “every N days” interval","e_name":"Device name: up to {lim_name} bytes (accented letters and emoji take more than one), no control characters","e_net":"The device did not answer: check the connection and try again","e_no_clock":"Every N days needs a start date: the device clock is not set","e_no_day":"Choose at least one day of the week","e_no_wfb":"No fallback network stored","e_no_zone":"Choose at least one zone","e_nodata":"No complete day of data yet: try again tomorrow.","e_not_factory":"Setup already completed: reload the page","e_notrial":"Not confirmed: the network trial is over, see its outcome.","e_nowind":"No wind pause in progress","e_ntf_seq":"Unknown message","e_ntf_wait":"A test was just sent: wait a few seconds","e_ntp":"Invalid NTP server","e_off":"Invalid list of slots to turn off","e_on":"Invalid value for the Wi-Fi radio: on or off","e_open_limit":"3 zones already open: close one first","e_ota_busy":"Not possible now: an update is running or the new firmware is still being verified","e_ota_factory":"Update not available before the initial setup","e_ota_pv":"Firmware update running or being verified: valves cannot be opened yet","e_par_mid":"With even or odd days the sequence must end before midnight: start earlier or shorten it.","e_pause":"Invalid suspend value: 0 or 1","e_pfx":"Invalid prefix (e.g. sensor.gw2000a)","e_plan_busy":"The device is busy: the change was not saved, try again in a moment","e_pri_open":"The main network has no password: an open network cannot be the fallback","e_prio":"Invalid priority: choose automatic, or manual with the path that goes first","e_pwd":"Password must be {lim_pw_lo} to {lim_pw_hi} characters","e_pwd2":"Passwords do not match","e_pwd_common":"This password is among the most common ones: choose another","e_pwd_ctx":"The password must not contain the product or device name","e_r8":"Invalid R8 mode","e_rate":"Too many attempts: wait a moment and try again.","e_role":"Installer only","e_rtc":"RTC clock not detected: No network unavailable","e_rtcsim":"Invalid RTC mode","e_seq":"Invalid zone sequence","e_sl_addr":"Invalid dish address: an IPv4 address, or empty for automatic","e_sl_key":"Unknown Starlink setting","e_sl_val":"Value out of range for this Starlink setting","e_slot":"Invalid program","e_slot_item":"Invalid program entry","e_solo":"Not available in No network","e_srv_busy":"The device is busy with another request: try again in a moment","e_ssid":"Enter the network name","e_sta_key":"The password of the network in use cannot be read back, so a failed try could not return to it: nothing was changed.","e_start":"Invalid start time","e_step":"Setup step not recognised: reload the page","e_thr":"Invalid threshold ({lim_thr_lo}–{lim_thr_hi})","e_timeout":"Request timed out: try again","e_tls_none":"Certificate not ready yet","e_too_big":"Request too large","e_trial":"Network trial running","e_tz":"Invalid time zone","e_units":"Invalid unit system","e_upd_id":"Unknown component: reload the page","e_upd_nocfm":"Nothing to confirm: reload the page","e_upd_pol":"Mode not available for this build","e_utf8":"Text with an invalid character encoding (not UTF-8): not saved","e_wfb_pwd":"Fallback network password: {lim_wpw_lo} to {lim_wpw_hi} characters","e_wfb_same":"The fallback network must differ from the main network","e_wind":"Threshold out of range (0 = off)","e_window_closed":"The time to set up the gateway is over: restart the gateway or unplug and plug back the network cable 3 times in a row, with no more than 20 seconds between one step and the next, then try again.","e_wpwd":"Wi-Fi password must be {lim_wpw_lo} to {lim_wpw_hi} characters (empty for open networks)","e_wxp":"Choose the weather page option","e_wzone":"Wi-Fi zone not in the device’s list","e_zone":"Invalid zone","empty":"Empty slot","es_bgt":"Black globe temperature","es_calc":"calculated","es_cap":"Capacitor","es_co2":"CO₂","es_co2d":"CO₂, 24 h average","es_co2i":"CO₂ console","es_co2id":"CO₂ console, 24 h average","es_cons":"Console","es_depth":"Water level","es_dp":"Dew point","es_g_air":"Air quality","es_g_bat":"Batteries","es_g_ch":"Extra channels","es_g_in":"Indoor (gateway)","es_g_oth":"Other sensors","es_g_out":"Outdoor","es_g_rain":"Rain","es_g_soil":"Soil and leaves","es_g_unk":"Other fields","es_g_wind":"Wind","es_in_h":"Measured by the gateway’s own sensor, indoors: shown for information only, never used for the weather adjustment.","es_leak":"Water leak","es_leak_n":"dry","es_leak_y":"leak!","es_ltd":"Lightning distance","es_ltn":"Lightning strikes","es_ltt":"Last lightning","es_lux":"Illuminance","es_lw":"Leaf wetness","es_no":"no","es_pm":"Particulate","es_pm25":"PM2.5","es_pm25d":"PM2.5, 24 h average","es_pmd":"Particulate, 24 h average","es_r1":"Last hour","es_rd":"Today","es_re":"Event","es_rm":"This month","es_rnow":"Raining now","es_rr":"Rain rate","es_rt":"Total","es_rw":"This week","es_ry":"This year","es_sec":"Soil conductivity","es_sm":"Soil moisture","es_st":"Soil temperature","es_tf":"Feels like","es_uv":"UV index","es_vpd":"Vapour pressure deficit","es_wbgt":"WBGT","es_wc":"Wind chill","es_wd10":"Direction, 10 min average","es_wg":"Gust","es_wgx":"Max gust today","es_ws10":"Speed, 10 min average","es_yes":"yes","every_n":"Every","find":"Find device","find_ok":"LED and beeper on for 10 s","from":"Starting","fw":"Firmware","fw_cur":"Installed version","fw_err":"Update failed: {err}","fwm_auto":"Automatic","fwm_ntf":"Notify only","fwm_off":"Off","fwn":"Update from the internet","fwn_av":"Version {ver} available","fwn_avm":"Version {ver} available (install by hand only)","fwn_check":"Check for updates","fwn_chk":"Checking…","fwn_go":"Install {ver}","fwn_inst":"Installing…","fwn_last":"Last check","fwn_notes":"Release notes","fwn_off":"Internet update is off: no check is made.","fwn_ok":"Up to date","fwn_rej_rb":"Version {ver} available, discarded after a failed update","fwn_ver":"Firmware update being verified: wait about a minute.","g":"Day","h":"h","h_man":"by hand (web app, HA)","h_met":"weather","h_none":"No record for this day.","h_o10":"skipped: zones full","h_o11":"closed: wind","h_o12":"skipped: wind","h_o13":"closed: paused","h_o14":"skipped: clock jump","h_o2":"stopped by hand","h_o3":"closed: rain","h_o4":"Close all","h_o5":"manual limit","h_o6":"firmware update","h_o7":"cut: restart or power loss","h_o8":"skipped: rain","h_o9":"skipped: paused","h_part":"Partial history: the day was full, its first records were overwritten.","h_real":"actually watered","h_res":"resumed","h_web":"web app","in_prog":"running","ip":"IP address","lk_bans":"Blocked addresses","lk_e_cert_regen":"Certificate regenerated","lk_e_fail":"Wrong password","lk_e_lock":"Blocked","lk_e_logout":"Logout","lk_e_ok":"Login","lk_e_pwd_change":"Password changed","lk_e_refused":"Refused while blocked","lk_e_unlock":"Unlocked","lk_fails":"Wrong passwords since startup","lk_nob":"No blocked address","lk_noev":"No event yet","lk_t":"Login attempts","loading":"Loading…","m_alt":"Altitude","m_batt":"Sensor array battery","m_batt_low":"low","m_batt_ok":"ok","m_cal":"Calibrate","m_data":"Data","m_days":"{count} days","m_eco":"Ecowitt","m_eco_none":"Not paired","m_eco_rx":"Last upload","m_et0y":"ET0 yesterday","m_etr":"Reference ET0 (100 %)","m_etr_h":"Daily evapotranspiration at which the programmed durations are right: {ref} is a typical summer day. Calibrate sets it from the last days, so that today’s durations stay as programmed.","m_f":"Reference lawn factor","m_fao":"Full","m_ha":"Home Assistant","m_harg":"Simple","m_hist":"Last days","m_lat":"Latitude","m_lon":"Longitude","m_meth":"Duration adjustment","m_none":"None","m_o_d":"default","m_o_h":"Home Assistant","m_o_m":"manual","m_o_p":"station pressure","m_o_t":"time zone","m_off":"Off","m_pa":"Absolute pressure","m_pfx":"Weather station prefix (Home Assistant)","m_pr":"Relative pressure","m_psl":"Sea-level pressure","m_pt_beds":"Beds, shrubs, hedges","m_pt_cool":"Cool-season lawn","m_pt_dry":"Mediterranean, low water","m_pt_none":"Not adapted","m_pt_tree":"Trees, orchard","m_pt_veg":"Vegetable garden","m_pt_warm":"Warm-season lawn","m_q_fb":"estimated: {list}","m_q_missing":"not enough data: durations unchanged","m_r24":"Rain last 24 h","m_rain_eco":"The rain skip uses the Ecowitt gateway (Weather card).","m_res":"Today","m_rh":"Humidity","m_rs":"Solar radiation","m_sh":"Sheltered from rain","m_t":"Temperature","m_u":"Wind","m_wx":"Sheltered from wind","min":"min","mixed":"Edited by zone","mmax":"Max manual watering","moon":"Moon","moon_0":"New moon","moon_1":"Waxing crescent","moon_2":"First quarter","moon_3":"Waxing gibbous","moon_4":"Full moon","moon_5":"Waning gibbous","moon_6":"Last quarter","moon_7":"Waning crescent","moon_il":"Moon illumination","msg_bk_giveup":"The restore could not be completed: check the settings.","msg_bk_made":"Backup created.","msg_bk_omit":"Backup created without {it}: its password could not be read. A restore keeps the device’s own.","msg_bk_part":"Restore interrupted: only part of the settings was written. Restore again.","msg_bk_refused":"Restore refused, nothing was changed: {it}.","msg_bk_restored":"Backup restored.","msg_bk_skip":"Restore: {n, plural, one {# value} other {# values}} not restored ({sec}).","msg_eco_batt":"A sensor of the weather station reports a low battery.","msg_eco_batt_ok":"Weather station batteries fine again after {min} min.","msg_eco_ip":"Weather gateway address {ip}: {why}.","msg_fw_available":"Firmware version {v} is available.","msg_fw_check_error":"The update channel could not be read: {err}.","msg_fw_check_refused":"Firmware check from Home Assistant refused. {why}","msg_fw_error":"Firmware update failed: {err}.","msg_fw_install_refused":"Firmware installation refused. {why}","msg_fw_installed":"Firmware version {v} installed.","msg_fw_mode_refused":"Firmware update mode from Home Assistant refused. {why}","msg_fw_refused":"Firmware upload from {ip} refused. {e}","msg_fw_rejected":"Firmware version {v} discarded: {why}.","msg_fw_rollback":"Firmware version {v} did not start: the device went back to the previous version.","msg_fw_unpublished":"No update is published for this device on its update channel yet.","msg_fw_unsigned":"Unsigned firmware accepted from {ip} (developer mode).","msg_ha_buzzer_refused":"Alarm sound setting from Home Assistant refused. {why}","msg_ha_calib_refused":"Calibration from Home Assistant refused. {why}","msg_ha_etr_refused":"Reference ET0 from Home Assistant refused. {why}","msg_ha_lost":"Home Assistant is disconnected.","msg_ha_lost_ok":"Home Assistant connected again after {min} min.","msg_http_busy":"Port {port}: {n} requests answered “device busy” while the other port was handling a long request (such as an update upload).","msg_irr_aux_refused":"Aux command refused. {why}","msg_irr_close_all":"Zone {z} closed by “Close all” after {min} min.","msg_irr_daily":"Yesterday: {runs, plural, one {# watering} other {# waterings}}, {min} min, {skips} skipped.","msg_irr_interrupted":"Zone {z} interrupted after {min} min: the device restarted while it was open.","msg_irr_limit_closed":"Zone {z} closed after {min} min: limit of a manual opening reached.","msg_irr_manual_full":"Zone {z} not opened: too many zones already open.","msg_irr_never_runs":"Zone {z}, program {s} is enabled but can never start. {why}","msg_irr_never_runs_ok":"Every enabled program can start again (after {min} min).","msg_irr_ota_closed":"Zone {z} closed after {min} min: firmware update.","msg_irr_overlap":"The programs open more zones at once than allowed: some starts will wait or be skipped.","msg_irr_overlap_ok":"The programs no longer open too many zones at once (after {min} min).","msg_irr_pause_closed":"Zone {z} closed after {min} min: programs paused.","msg_irr_rain_closed":"Zone {z} closed after {min} min: rain over the threshold.","msg_irr_rapid_ok":"Quick setup applied to program {s}: {n, plural, one {# zone} other {# zones}}.","msg_irr_rapid_refused":"Quick setup of program {s} refused. {why}","msg_irr_set_slot":"Zone {z}, program {s} set.","msg_irr_set_slot_refused":"Zone {z}, program {s} refused. {why}","msg_irr_skip_full":"Zone {z}, program {s} skipped: too many zones already open.","msg_irr_skip_jump":"Zone {z}, program {s} skipped: the clock jumped over its start.","msg_irr_skip_pause":"Zone {z}, program {s} skipped: programs paused.","msg_irr_skip_rain":"Zone {z}, program {s} skipped: rain over the threshold.","msg_irr_skip_wind":"Zone {z}, program {s} skipped: wind over the threshold.","msg_irr_slot_refused":"Zone {z}, program {s}: change of “{f}” refused. {why}","msg_irr_wait_line":"Zone {z}, program {s} waiting: it starts when another zone closes.","msg_irr_wind_closed":"Zone {z} closed after {min} min: wind over the threshold.","msg_irr_wind_ignore_refused":"Ignore wind from Home Assistant refused. {why}","msg_irr_zone_done":"Zone {z} finished after {min} min.","msg_irr_zone_open":"Zone {z} opened ({src}).","msg_irr_zone_refused":"Zone {z} not opened. {why}","msg_irr_zone_stop":"Zone {z} closed by hand after {min} min.","msg_log_cleared":"Log cleared by the installer: the earlier messages were deleted.","msg_log_dropped":"{n} messages could not be saved in the log: the history has a gap here.","msg_log_fmt":"A log in an older format (version {v}) was found and set aside: the earlier messages are not shown.","msg_log_no_part":"This device has no space for the log in its memory: messages are lost at every restart. Reinstall the firmware by cable to fix it.","msg_met_method_invalid":"Irrigation method written from Home Assistant refused: not valid.","msg_met_over":"Threshold exceeded: {what}.","msg_met_prefix_invalid":"Weather prefix written from Home Assistant refused. {why}","msg_met_rain_bad":"The rain value is not usable: the rain skip is ignored.","msg_met_rain_bad_ok":"Rain value usable again after {min} min.","msg_met_rain_invalid":"Rain entity written from Home Assistant refused. {why}","msg_met_rain_old":"Rain data missing or too old: the rain skip is ignored.","msg_met_rain_old_ok":"Rain data back after {min} min.","msg_met_rain_unit":"The rain source has a unit that is not accepted: the value is ignored.","msg_met_rain_unit_ok":"Rain unit accepted again after {min} min.","msg_met_wind_old":"Wind data missing or too old: the wind pause is ignored.","msg_met_wind_old_ok":"Wind data back after {min} min.","msg_met_wxp_changed":"Weather page access changed ({how}): {v}.","msg_net_addr_ko":"{if}: connected, but without an address: {why}.","msg_net_addr_ko_ok":"{if}: address received after {min} min.","msg_net_addr_lease":"The router gave the device a new address: {old} → {new}. Pages open on {old} must move to {new} or to the device’s name.","msg_net_ap_off":"Recovery hotspot closed: {why}.","msg_net_ap_on":"Recovery hotspot on: the device can be reached by joining its own Wi-Fi network.","msg_net_ap_on_ok":"Recovery hotspot off after {min} min.","msg_net_ap_why":"Recovery hotspot opened: {why}.","msg_net_back":"Back on {to}.","msg_net_back_ko":"Return from the fallback refused: {why}. The device stays on the fallback.","msg_net_back_ok":"Back on the main Wi-Fi network from the fallback.","msg_net_eth_lost":"Cable: no link. Check the network cable and the port of the switch or router.","msg_net_eth_lost_ok":"Cable: link back after {min} min.","msg_net_failover":"Internet now goes through {to} instead of {from}.","msg_net_fallback":"Main Wi-Fi network not reachable: the device is now on the fallback Wi-Fi network. Check the access point of the main network.","msg_net_fallback_ok":"Back on the main Wi-Fi network after {min} min on the fallback one.","msg_net_inet_lost":"Internet not reachable through {via}: {why}.","msg_net_inet_lost_ok":"Internet reachable again through {via} after {min} min.","msg_net_link":"{if}: link {up}.","msg_net_lost":"No network connection: none of the device’s interfaces is connected. Check that the router is on and that the cable or the Wi-Fi signal reaches the device.","msg_net_lost_ok":"Network connection back after {min} min.","msg_net_profile_ko":"The settings of {con} were not saved: {why}. The previous settings stay in use.","msg_net_swap":"Main and fallback Wi-Fi networks swapped.","msg_net_swap_fix":"A swap of the Wi-Fi networks interrupted by a restart was completed at start.","msg_net_swap_save_ko":"The swap could not be saved: nothing was changed.","msg_net_swap_untried":"Main and fallback Wi-Fi networks swapped without a trial: {why}.","msg_net_trial_cancel":"Network change cancelled: the previous settings are back in use.","msg_net_trial_inet":"The new network settings connect to the local network, but Internet is not reachable through them. Check the gateway and DNS addresses.","msg_net_trial_ko":"The new network settings did not connect: {why}. The previous settings are back in use.","msg_net_trial_ok":"New network settings confirmed and in use.","msg_net_trial_to":"The new network settings were not confirmed in time: the previous settings are back in use. To keep the new ones, reopen the page at the new address and confirm before the time runs out.","msg_net_try":"{if}: connecting to {slot}.","msg_net_try_ko":"{if}: not connected to {slot}: {why} (code {rc}).","msg_net_try_rep":"{if}: still not connected to {slot} after {n} attempts: {why}.","msg_net_up":"{if}: connected to {slot}, address {how}.","msg_net_wfb_del":"Fallback Wi-Fi network removed: the device now uses the main network only.","msg_net_wfb_set":"Fallback Wi-Fi network saved: the device uses it when the main one is not reachable.","msg_ntf_test":"Test message.","msg_sec_cert":"The HTTPS certificate was regenerated.","msg_sec_key_new":"The HTTPS key changed: browsers will show the warning again. New fingerprint: {fp}","msg_sec_lock":"Address {ip} blocked for {s} s after wrong passwords.","msg_sec_login_ko":"Wrong password from {ip}.","msg_sec_login_ok":"Signed in as {role} from {ip}.","msg_sec_login_unk":"Sign-in refused from {ip}: no such account.","msg_sec_logout":"Signed out ({role}).","msg_sec_pwd":"The installer password was changed.","msg_sec_pwd_rec":"The installer password was replaced through the recovery window, from {ip}.","msg_sec_rec_end":"Recovery window closed without being used.","msg_sec_rec_open":"Recovery window opened ({how}): until it closes, a new installer password can be set from the local network.","msg_sec_refused":"{n, plural, one {# request} other {# requests}} refused from {ip} while blocked.","msg_sec_save_ko":"The blocked addresses could not be saved: a restart forgets the recent blocks.","msg_sec_show":"A stored secret was shown ({what}), asked from {ip}.","msg_sec_unlock":"Block ended: {ip}.","msg_sec_upwd":"The user password was changed by the {role}.","msg_setup_wzone":"Wi-Fi rules of {z} applied: the radio confirms them.","msg_setup_wzone_ko":"Wi-Fi rules of {z} not applied: the radio stays on those of {r}.","msg_sl_addr":"Starlink dish address: {how}.","msg_sl_al_dish_water":"Starlink dish: water detected in the dish.","msg_sl_al_dish_water_ok":"Starlink dish: water detected in the dish, over after {min} min.","msg_sl_al_install_pending":"Starlink dish: update waiting to be installed.","msg_sl_al_install_pending_ok":"Starlink dish: update waiting to be installed, over after {min} min.","msg_sl_al_is_heating":"Starlink dish: heating (snow melt).","msg_sl_al_is_heating_ok":"Starlink dish: heating (snow melt), over after {min} min.","msg_sl_al_low_motor_current":"Starlink dish: low motor current.","msg_sl_al_low_motor_current_ok":"Starlink dish: low motor current, over after {min} min.","msg_sl_al_lower_signal":"Starlink dish: signal lower than predicted.","msg_sl_al_lower_signal_ok":"Starlink dish: signal lower than predicted, over after {min} min.","msg_sl_al_mast_not_vertical":"Starlink dish: mast not vertical.","msg_sl_al_mast_not_vertical_ok":"Starlink dish: mast not vertical, over after {min} min.","msg_sl_al_motors_stuck":"Starlink dish: motors stuck.","msg_sl_al_motors_stuck_ok":"Starlink dish: motors stuck, over after {min} min.","msg_sl_al_no_eth_link":"Starlink dish: no Ethernet link.","msg_sl_al_no_eth_link_ok":"Starlink dish: no Ethernet link, over after {min} min.","msg_sl_al_obs_map_reset":"Starlink dish: obstruction map reset.","msg_sl_al_obs_map_reset_ok":"Starlink dish: obstruction map reset, over after {min} min.","msg_sl_al_obstructed":"Starlink dish: sky view obstructed.","msg_sl_al_obstructed_ok":"Starlink dish: sky view obstructed, over after {min} min.","msg_sl_al_power_save_idle":"Starlink dish: asleep (power save).","msg_sl_al_power_save_idle_ok":"Starlink dish: asleep (power save), over after {min} min.","msg_sl_al_psu_throttle":"Starlink dish: power supply slowed down by heat.","msg_sl_al_psu_throttle_ok":"Starlink dish: power supply slowed down by heat, over after {min} min.","msg_sl_al_router_water":"Starlink dish: water detected in the Starlink router.","msg_sl_al_router_water_ok":"Starlink dish: water detected in the Starlink router, over after {min} min.","msg_sl_al_slow_eth":"Starlink dish: slow Ethernet link.","msg_sl_al_slow_eth_100":"Starlink dish: Ethernet link at 100 Mb/s.","msg_sl_al_slow_eth_100_ok":"Starlink dish: Ethernet link at 100 Mb/s, over after {min} min.","msg_sl_al_slow_eth_ok":"Starlink dish: slow Ethernet link, over after {min} min.","msg_sl_al_telem_stale":"Starlink dish: antenna telemetry stale.","msg_sl_al_telem_stale_ok":"Starlink dish: antenna telemetry stale, over after {min} min.","msg_sl_al_thermal_shutdown":"Starlink dish: shut down for overheating.","msg_sl_al_thermal_shutdown_ok":"Starlink dish: shut down for overheating, over after {min} min.","msg_sl_al_thermal_throttle":"Starlink dish: slowed down by heat.","msg_sl_al_thermal_throttle_ok":"Starlink dish: slowed down by heat, over after {min} min.","msg_sl_al_unexpected_location":"Starlink dish: unexpected location.","msg_sl_al_unexpected_location_ok":"Starlink dish: unexpected location, over after {min} min.","msg_sl_al_upsu_port_slow":"Starlink dish: slow router port on the power supply.","msg_sl_al_upsu_port_slow_ok":"Starlink dish: slow router port on the power supply, over after {min} min.","msg_sl_cfg_ko":"Starlink setting {k} not changed ({e}).","msg_sl_cfg_ok":"Starlink setting {k} changed: {v}.","msg_sl_dis_account_disabled":"Starlink service disabled: Starlink account disabled.","msg_sl_dis_account_disabled_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_aviation":"Starlink service disabled: aviation limits in force.","msg_sl_dis_aviation_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_blocked_area":"Starlink service disabled: area not served.","msg_sl_dis_blocked_area_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_blocked_country":"Starlink service disabled: country not served.","msg_sl_dis_blocked_country_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_cell_disabled":"Starlink service disabled: service cell disabled.","msg_sl_dis_cell_disabled_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_in_ocean":"Starlink service disabled: at sea without a maritime plan.","msg_sl_dis_in_ocean_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_moving_too_fast":"Starlink service disabled: moving too fast for the plan.","msg_sl_dis_moving_too_fast_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_no_active_account":"Starlink service disabled: no active Starlink account.","msg_sl_dis_no_active_account_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_other":"Starlink service disabled: {c}.","msg_sl_dis_other_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_outside_home":"Starlink service disabled: outside the plan’s home region.","msg_sl_dis_outside_home_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_overage_sandbox":"Starlink service disabled: data allowance used up.","msg_sl_dis_overage_sandbox_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_roam_restricted":"Starlink service disabled: roaming not allowed by the plan.","msg_sl_dis_roam_restricted_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_too_far":"Starlink service disabled: too far from the service address.","msg_sl_dis_too_far_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_unknown_location":"Starlink service disabled: position not known to the dish.","msg_sl_dis_unknown_location_ok":"Starlink service enabled again after {min} min.","msg_sl_dis_unsupported_version":"Starlink service disabled: dish firmware no longer supported.","msg_sl_dis_unsupported_version_ok":"Starlink service enabled again after {min} min.","msg_sl_enum_unknown":"Starlink field {f}: unknown value {n}.","msg_sl_field":"Starlink field {f} missing in this dish firmware: not shown.","msg_sl_found":"Starlink dish found ({how}, through {via}).","msg_sl_fw":"Starlink dish firmware {v}.","msg_sl_lost":"The Starlink dish does not answer.","msg_sl_lost_ok":"The Starlink dish answers again after {min} min.","msg_sl_ob_na":"This dish firmware does not send the sky map.","msg_sl_ob_nd":"The dish has not mapped the sky yet.","msg_sl_ob_now":"The dish is obstructed right now.","msg_sl_ob_ns":"The dish sends the sky map but no obstruction figures.","msg_sl_ob_obs":"Obstacles interrupt the dish’s view of the sky.","msg_sl_ob_ok":"The dish sees no obstacles.","msg_sl_out_actuator":"Starlink connection down: motors moving.","msg_sl_out_actuator_ok":"Starlink connection back after {min} min.","msg_sl_out_booting":"Starlink connection down: booting.","msg_sl_out_booting_ok":"Starlink connection back after {min} min.","msg_sl_out_cable_test":"Starlink connection down: cable test.","msg_sl_out_cable_test_ok":"Starlink connection back after {min} min.","msg_sl_out_inhibit_rf":"Starlink connection down: radio inhibited.","msg_sl_out_inhibit_rf_ok":"Starlink connection back after {min} min.","msg_sl_out_no_downlink":"Starlink connection down: no downlink.","msg_sl_out_no_downlink_ok":"Starlink connection back after {min} min.","msg_sl_out_no_pings":"Starlink connection down: no network replies.","msg_sl_out_no_pings_ok":"Starlink connection back after {min} min.","msg_sl_out_no_sats":"Starlink connection down: no satellites.","msg_sl_out_no_sats_ok":"Starlink connection back after {min} min.","msg_sl_out_no_schedule":"Starlink connection down: no satellite schedule.","msg_sl_out_no_schedule_ok":"Starlink connection back after {min} min.","msg_sl_out_obstructed":"Starlink connection down: obstructed.","msg_sl_out_obstructed_ok":"Starlink connection back after {min} min.","msg_sl_out_other":"Starlink connection down: {c}.","msg_sl_out_other_ok":"Starlink connection back after {min} min.","msg_sl_out_sky_search":"Starlink connection down: searching the sky.","msg_sl_out_sky_search_ok":"Starlink connection back after {min} min.","msg_sl_out_sleeping":"Starlink connection down: asleep (power save).","msg_sl_out_sleeping_ok":"Starlink connection back after {min} min.","msg_sl_out_stowed":"Starlink connection down: stowed.","msg_sl_out_stowed_ok":"Starlink connection back after {min} min.","msg_sl_out_thermal_shutdown":"Starlink connection down: overheating.","msg_sl_out_thermal_shutdown_ok":"Starlink connection back after {min} min.","msg_sl_overage":"Starlink speed limited: data beyond the plan.","msg_sl_overage_ok":"Starlink speed limit lifted after {min} min.","msg_sl_proto_ko":"The Starlink dish’s fields cannot be read ({e}).","msg_sl_proto_ko_ok":"The Starlink dish’s fields are read again after {min} min.","msg_sl_proto_res":"Starlink dish fields read (API {v}).","msg_sl_pt_ccw":"Turn the dish {d}° anticlockwise.","msg_sl_pt_conv":"The dish is still refining its orientation (uncertainty {unc}°).","msg_sl_pt_cw":"Turn the dish {d}° clockwise.","msg_sl_pt_down":"Lower the dish’s aim by {d}°.","msg_sl_pt_flat":"The dish is aligned but too flat.","msg_sl_pt_flat2":"The dish is aligned but critically flat.","msg_sl_pt_move":"The dish is moving on its motors.","msg_sl_pt_na":"This dish firmware does not send the pointing data.","msg_sl_pt_nv":"The dish does not know its orientation yet ({est}).","msg_sl_pt_off":"The dish is not aligned.","msg_sl_pt_ok":"The dish is aligned.","msg_sl_pt_up":"Raise the dish’s aim by {d}°.","msg_sl_raw_trunc":"Raw data cut at {kib} KiB: the dish sent more than the gateway shows.","msg_sl_reboot_soon":"The Starlink dish reboots for an update in {in} min: the connection drops for a few minutes.","msg_sl_reboot_soon_ok":"The Starlink dish’s scheduled reboot is over ({min} min).","msg_sl_selftest":"Starlink dish self test failed ({c}).","msg_sl_selftest_ok":"Starlink dish self test passed again after {min} min.","msg_sl_sleep_soon":"The Starlink dish goes to sleep (power save) in {in} min: the gateway loses this connection.","msg_sl_sleep_soon_ok":"The Starlink dish’s sleep window has begun or was cancelled ({min} min).","msg_sl_stowed":"The Starlink dish is stowed: no connection.","msg_sl_stowed_ok":"The Starlink dish is out of the stowed position after {min} min.","msg_sl_upd_disabled":"Starlink dish update: updates disabled.","msg_sl_upd_faulted":"Starlink dish update: update failed.","msg_sl_upd_fetching":"Starlink dish update: downloading.","msg_sl_upd_idle":"Starlink dish update: idle.","msg_sl_upd_other":"Starlink dish update: {c}.","msg_sl_upd_post_check":"Starlink dish update: checking after install.","msg_sl_upd_pre_check":"Starlink dish update: checking before install.","msg_sl_upd_reboot_required":"Starlink dish update: reboot required.","msg_sl_upd_writing":"Starlink dish update: installing.","msg_sys_board_fault":"The board did not fully answer at start-up: some of its functions may not work.","msg_sys_boot":"Device started: {why} ({rr}).","msg_sys_boot_fault":"The device restarted after a fault: {rr}.","msg_sys_clock_bad":"Date and time are not valid.","msg_sys_clock_bad_ok":"Date and time valid again after {min} min.","msg_sys_devmode":"{on, plural, =0 {Developer mode switched off} other {Developer mode switched on}} from {ip}.","msg_sys_https_ko":"The secure connection (HTTPS) could not start: the device is short of memory. The page keeps working over http; the device keeps trying on its own. A restart from System may bring it back sooner.","msg_sys_https_ko_ok":"The secure connection (HTTPS) is on again (after {min} min).","msg_sys_pwd_rec_ko":"The installer password was NOT replaced: the device could not store the recovery. The old password still holds; open the recovery window again.","msg_sys_reset_ko":"The last reset could not erase all the stored settings. Repeat the reset before handing the device over.","msg_sys_save_ko":"A setting could not be written to the device memory: the changes made since are lost at the next restart. Download a backup and contact support if it happens again.","msg_sys_text_refused":"Text written from Home Assistant refused and restored. {why}","msg_sys_wiped":"The stored settings were erased before this start: {how, plural, =1 {network and password reset with the button} =2 {factory reset with the button} =3 {factory reset from the page} =5 {erased from outside this device’s controls (a flashing tool or the system after a memory fault)} other {they belonged to another product}}. If nobody here asked for it, check who can reach the device and set it up again.","msg_upd_run_left":"{by} left out {k}: its last check failed.","msg_uplink_en":"{if} {on}.","msg_uplink_nolease":"Wi-Fi goes first, but the Wi-Fi has no address from its router: traffic leaves through the cable.","msg_uplink_nolease_ok":"The Wi-Fi has its address again: traffic leaves through it (after {min} min).","msg_uplink_path":"The traffic does not leave through {exp} as the priority expects, but through {dev}: {why}.","msg_uplink_path_ko":"The traffic has been leaving through {dev} instead of {exp} for more than one check: {why}. Check the connection priority and the router.","msg_uplink_path_ko_ok":"The traffic leaves through the expected connection again (after {min} min).","msg_uplink_path_ok":"The traffic leaves through the expected connection again (after {min} min).","msg_uplink_prio":"Connection priority: {mode}, first {first}.","msg_uplink_refused":"Priority change refused: {why}.","mw_con_ap":"the recovery hotspot","mw_con_eth":"the cable","mw_con_sta":"the main Wi-Fi network","mw_con_wfb":"the fallback Wi-Fi network","mw_dev_none":"no interface","mw_e_check":"not confirmed by the read-back","mw_e_dish":"refused by the dish","mw_e_gone":"no longer offered by the dish","mw_e_noans":"no answer","mw_e_parse":"answer not readable","mw_e_perm":"not supported in this version","mw_e_refl":"the dish refused the schema request","mw_e_unimpl":"request unknown to this dish firmware","mw_err_confirm":"the new version could not be confirmed","mw_err_dl":"download failed","mw_err_dns":"server name not found (DNS)","mw_err_http":"server error","mw_err_img":"invalid image","mw_err_manifest":"invalid update information","mw_err_md5":"checksum mismatch","mw_err_mem":"not enough free memory to start the check","mw_err_net":"no network","mw_err_plat":"the device could not verify or start the new image","mw_err_power":"the valve power did not switch off","mw_err_sig":"invalid signature","mw_err_timeout":"the server did not answer in time","mw_err_tls":"secure connection failed","mw_exp_eth":"the cable","mw_exp_wifi":"Wi-Fi","mw_f_days":"days","mw_f_dur":"duration","mw_f_enable":"enabled","mw_f_every_n":"interval in days","mw_f_from":"first day","mw_f_mode":"mode","mw_f_start":"start time","mw_first_eth":"the cable","mw_first_wifi":"Wi-Fi","mw_from_ap":"the recovery hotspot","mw_from_eth":"the cable","mw_from_wifi":"Wi-Fi","mw_how_auto":"automatic","mw_how_boot":"BOOT button","mw_how_btn":"button","mw_how_cli":"console","mw_how_dhcp":"received from the router (DHCP)","mw_how_manual":"address set by the installer","mw_how_page":"settings page","mw_how_restore":"restore of a backup","mw_how_static":"fixed (static)","mw_how_wizard":"setup","mw_if_eth":"the cable","mw_if_wifi":"Wi-Fi","mw_ip_all":"all addresses","mw_k_defer":"3-day update deferral","mw_k_net.ssid":"the main Wi-Fi network","mw_k_net.wfb":"the backup Wi-Fi network","mw_k_ps":"power save","mw_k_rb_hour":"reboot hour for updates","mw_k_snow":"snow melt mode","mw_mode_auto":"automatic","mw_mode_manual":"manual","mw_on_off":"disabled","mw_on_on":"enabled","mw_role_admin":"installer","mw_role_user":"user","mw_rr_brownout":"supply voltage drop","mw_rr_deepsleep":"wake from sleep","mw_rr_ext":"reset pin","mw_rr_int_wdt":"interrupt watchdog","mw_rr_other":"other cause","mw_rr_panic":"firmware crash","mw_rr_poweron":"power-on","mw_rr_sw":"software restart","mw_rr_task_wdt":"task watchdog","mw_rr_wdt":"watchdog","mw_slot_fb":"the fallback Wi-Fi network","mw_slot_lan":"the wired network","mw_slot_pri":"the main Wi-Fi network","mw_snow_ALWAYS_OFF":"always off","mw_snow_ALWAYS_ON":"always on","mw_snow_AUTO":"automatic","mw_src_ha":"Home Assistant","mw_src_s1":"program 1","mw_src_s2":"program 2","mw_src_s3":"program 3","mw_src_web":"by hand, from the page","mw_to_ap":"the recovery hotspot","mw_to_eth":"the cable","mw_to_wifi":"Wi-Fi","mw_up_down":"down","mw_up_up":"up","mw_v_public":"public page","mw_v_station":"station access only","mw_via_ap":"the recovery hotspot","mw_via_eth":"the cable","mw_via_lan":"the local network","mw_via_wifi":"Wi-Fi","mw_what_ap":"hotspot","mw_what_hakey":"API key","mw_what_rain":"rain","mw_what_wfb":"fallback Wi-Fi","mw_what_wifi":"Wi-Fi","mw_what_wind":"wind","mw_why_accepted":"accepted by the installer","mw_why_ap_stop":"turned off by a command","mw_why_ap_time":"time limit reached","mw_why_ap_up":"the device is connected to the network","mw_why_ap_user":"requested by the user","mw_why_assoc":"the access point refused the connection. It may have too many devices connected or a device filter","mw_why_auth":"the access point did not complete the sign-in. Check the password; a weak signal gives the same failure","mw_why_dev":"developer tools","mw_why_dhcp":"the router did not assign an address. Check its DHCP service, or set a fixed address","mw_why_factory":"factory reset","mw_why_force":"asked anyway after the check of the old main network failed","mw_why_gw":"the router did not answer at the gateway address entered","mw_why_gw_ko":"the router does not answer. Check that it is on, or the address settings","mw_why_ha":"restart from Home Assistant","mw_why_img":"invalid image","mw_why_io":"they could not be written to storage","mw_why_load":"the system did not accept them","mw_why_lost":"the access point is no longer heard. Check that it is on and the signal","mw_why_metric":"the other connection’s default route has the lower metric","mw_why_network":"network settings changed","mw_why_no_ap":"network not found. Check that the access point is on and in range, the network name, and that the network is protected as configured","mw_why_no_cfg":"no network is configured","mw_why_no_ext":"the router answers, its Internet connection does not. Check the router or the provider’s line","mw_why_no_link":"the cable has no link. Check the network cable and the port of the switch or router","mw_why_no_net":"none of the configured networks could be joined","mw_why_nogw":"the expected connection has no default route","mw_why_noroute":"the system has no route to Internet","mw_why_offline":"the device was not connected","mw_why_other":"failure not classified","mw_why_paired":"address pinned","mw_why_portal":"the network asks to sign in on a web page before it gives access to Internet","mw_why_power":"power-on","mw_why_prod":"made for another product","mw_why_product":"product change","mw_why_req":"restart requested","mw_why_restore":"restore of a backup","mw_why_rule":"a routing rule sends the traffic elsewhere","mw_why_sec":"the network was found, but its protection does not match the one configured. Check the security settings of the access point","mw_why_seen":"new address held","mw_why_setup":"end of the setup","mw_why_sig":"invalid signature","mw_why_test":"the check of the new settings failed","mw_why_unknown":"cause not recorded","mw_why_update":"firmware update","mw_why_user":"restart asked by the user","mw_why_weak":"the network is heard, but its signal is too weak. Move the device or the access point closer","mw_why_wifi":"the Wi-Fi network was not joined","next":"Next start","next_day":"Next day","next_week":"Next week","no_irr":"No watering on this day.","now_run":"Watering","ntp":"NTP servers","offline":"Device unreachable","ok":"OK","ovl":"Overlap","ovl_ban":"{count} zones open at once {from}–{to}: {zones}","pause":"Pause programs","paused":"Programs paused","pick_date":"Choose a day","pick_day":"Pick at least one day.","pick_zone":"Include at least one zone.","prev_day":"Previous day","prev_week":"Previous week","r":"Quick","rain":"Rain","rain_attr":"Attribute (optional)","rain_badv":"Non-numeric value (wrong entity or attribute?)","rain_ent":"Last-24h rain entity (entity_id)","rain_old":"Value older than 6 h: ignored","rain_skip":"Rain skip","rain_thr":"Threshold","rainskip":"Starts skipped for rain","rainskip_nx":"Next start, sheltered zone: {zone}, {when}.","rainskip_sh":"Zones sheltered from rain run anyway.","restart_b":"Restart","rtc":"RTC clock","rtc_abs":"not detected","rtc_bad":"present, time lost (battery?)","rtc_ok":"present, time valid","s":"System","saved":"Saved","sec":"Security","seq_hdr":"Zones in sequence","signal":"Signal","silence":"Silence alarm","slot":"Slot","st":"Status","start":"Start","sunrise":"Sunrise","sunset":"Sunset","time":"Date and time","tls_crt":"Certificate fingerprint (SHA-256)","tls_note":"The certificate is made by the device itself, so browsers show a warning the first time. Before accepting it, check that the fingerprint shown by the browser matches the one here.","tls_spki":"Key fingerprint (SHA-256)","today":"today","turn_off_slot":"Turn off slot {slot}","tz":"Time zone","un_i":"Imperial","un_m":"Metric","uni":"In quick sequence","units":"Units","up":"Move up","uptime":"Up for","vp":"Valve power","vp_off":"Off","vp_on":"On","w_dir":"Direction","w_gust":"Gust","w_spd":"Speed","w_thr_g":"Gust threshold","w_thr_u":"Mean threshold (10 min)","wd_e":"E","wd_n":"N","wd_ne":"NE","wd_nw":"NW","wd_s":"S","wd_se":"SE","wd_sw":"SW","wd_w":"W","wfb_chip":"Fallback Wi-Fi","wifi":"Wi-Fi","wind_h":"Wind","wind_ign":"Ignore wind","wind_ignd":"Wind ignored until the end of this cycle","wind_nosrc":"No weather source: choose one in the Weather card","wind_over_nx":"Wind over threshold: the next scheduled starts wait for it to drop.","wp":"Wind pause","wp_res":"Expected resume {time} (in {dur}), after 10 min under the thresholds","wp_skip":"If the wind stays up, the rest of the cycle is skipped at {time}, when the window ends","wp_win":"window until {time}","wp_zs":"Paused: {list}","ws_now":"Phone time","ww":"Waiting for the wind to drop","ww_zs":"Waiting: {list}","wx":"Weather","wx_24":"24 h","wx_7":"7 days","wx_c":"Coefficients","wx_c_off":"Duration adjustment is off: no coefficients are computed. Turn it on in System → Weather.","wx_g":"Charts","wx_s":"Sensors","wxp_0":"Station access only","wxp_0h":"Without signing in only the sign-in page is shown.","wxp_nosrc":"No weather source is set: the public page is not shown yet.","x_all_zones":"All zones","x_bad_ent":"Entity ID such as sensor.rain_today","x_close_q":"Close all zone valves?","x_closed":"Closed","x_d":"d","x_device":"Device","x_diag":"Diagnostics","x_down":"Move down","x_eco_none":"Every field of the last upload is already shown in Sensors","x_eco_pair":"Pairing","x_end":"ends","x_ev_all":"Show all","x_ev_end":"{zone}: finished","x_ev_less":"Show fewer","x_ev_none":"No events in the last 48 hours","x_ev_run":"{zone}: started, {min} min","x_ev_set1":"Slot {slots} written on {count, plural, one {# zone} other {# zones}}","x_ev_setn":"Slots {slots} written on {count, plural, one {# zone} other {# zones}}","x_feed_stale":"Weather station not updating","x_feed_unpaired":"Weather station not paired","x_full_day":"Whole day","x_fwm":"Firmware updates","x_fwsrc":"Update source","x_irrigation":"Irrigation","x_log":"Events","x_man_open":"Manual opening","x_no":"No","x_no_dev":"No Irry device found in Home Assistant.","x_no_svc":"Irry actions not found: update the device firmware, then reload the ESPHome integration","x_open":"Open","x_ovl_pos":"{count, plural, one {# possible overlap} other {# possible overlaps}} (programmed durations)","x_ovl_poss":"Possible overlap","x_ovl_sum":"{count, plural, one {# overlap} other {# overlaps}}, up to {max} zones at once","x_ovl_today":"{count} with today’s durations","x_planned":"Planned","x_position":"Position in use","x_pressure":"Pressure","x_problems":"Problems","x_pt":"Crop","x_rain_daily":"Daily rain","x_rain_day":"rain {rain} {u}","x_rain_unit":"unit of the value is not mm: value ignored","x_restart_q":"Restart the device?","x_saving":"Saving…","x_sec_ev":"Last security event","x_sec_for":"{ip} for {d}","x_sec_list":"Blocked until","x_sec_lock":"Login lockout","x_sec_until":"{ip} until {t}","x_station":"Station","x_sun":"Sun","x_tab_now":"Current","x_tail":"Continues from the day before","x_today_est":"≈ {min} min today","x_tsrc":"Time source","x_tvalid":"Time valid","x_un_auto":"Automatic (time zone)","x_unav":"Unavailable","x_wd_collecting":"Collecting weather data","x_wd_ene":"ENE","x_wd_ese":"ESE","x_wd_fallback":"Weather data partial: fallback values in use","x_wd_missing":"Weather data missing","x_wd_nne":"NNE","x_wd_nnw":"NNW","x_wd_sse":"SSE","x_wd_ssw":"SSW","x_wd_wnw":"WNW","x_wd_wsw":"WSW","x_wdata":"Weather data","x_why_hist":"hold for the history","x_why_noalarm":"No alarm sounding","x_why_nozone":"No zone open","x_wifi_fb":"Connected to the fallback Wi-Fi network","x_wifi_pri":"Primary","x_wind_over":"Wind over threshold","x_wind_res":"Resume after wind","x_wsrc":"Weather source","x_yes":"Yes","x_zf":"Zone factor","x_zname":"Zone name","x_zone_n":"Zone {n}","x_zoom":"Irrigation hours only","z_off":"No program","zones":"Zones"},"it":{"acc_admin":"Installatore","acc_user":"Utente","active":"Attivo","all":"Tutti","allok":"Tutto a posto","applied":"Slot {slot} scritto su {count, plural, one {# zona} other {# zone}}","apply":"Applica allo slot {slot}","aux_def":"Aux","aux_m":"Modalità Aux","aux_m_last":"All’avvio: ultimo stato","aux_m_off":"All’avvio: sempre OFF","aux_m_on":"All’avvio: sempre ON","aux_m_sync":"Sincronizzato con le zone","aux_name":"Nome Aux","aux_tof":"Ritardo spegnimento (s)","aux_ton":"Ritardo accensione (s)","buz":"Segnalazione acustica allarmi","buz_from":"Silenzio dalle","buz_h":"Con un allarme attivo (per esempio ora non valida) il cicalino suona 3 bip brevi ogni 30 s; suona anche quando una valvola si apre o si chiude. Tacita, o una pressione breve del pulsante BOOT, lo ferma finché l’allarme non sparisce. Con l’ora non valida la fascia di silenzio non si applica.","buz_off":"Spento","buz_on":"Acceso","buz_q":"Fascia di silenzio","buz_to":"Alle","cfg":"Configurazione","ch_ha_lost":"Home Assistant non connesso","ch_net_lost":"Wi-Fi non connesso","ch_rain_bad":"Pioggia: {why}","ch_time_bad":"Ora non valida","ch_trial":"Prova di rete in corso","ch_wind_old":"Vento: dati assenti o vecchi, si irriga","close_all":"Chiudi tutte","day_list":"Elenco del giorno","days":"Giorni","days_u":"giorni","dm_even":"Pari","dm_every":"Ogni N","dm_odd":"Dispari","dm_week":"Settimana","dur":"Durata","dur_zone":"Durata per zona","e_adminpwd":"Password installatore errata","e_alt":"Altitudine tra {lim_alt_lo} e {lim_alt_hi} m","e_appwd":"La password del punto di accesso deve avere da {lim_appw_lo} a {lim_appw_hi} caratteri","e_auth":"Sessione scaduta: accedi di nuovo","e_aux":"Comando Aux non valido","e_aux_ota":"Aggiornamento firmware in corso: Aux non comandabile ora","e_aux_sync":"Aux segue le valvole (modo Sync)","e_aux_zone":"Aux non disponibile: R8 è una zona","e_auxdly":"Ritardi Aux: accensione da {lim_aux_on_lo} a {lim_aux_on_hi} s, spegnimento da {lim_aux_off_lo} a {lim_aux_off_hi} s","e_auxlabel":"Nome Aux troppo lungo: al massimo {lim_lbl} byte (lettere accentate ed emoji ne occupano più di uno)","e_auxmode":"Modo Aux non valido","e_bad_request":"Richiesta non valida","e_badlogin":"Utente o password errati","e_bk_busy":"Un’altra operazione è in corso: riprova tra poco","e_bk_crypt":"Cifratura del backup non riuscita nel dispositivo: riprova e, se si ripete, riavvia il dispositivo","e_bk_expired":"Il backup non è più disponibile: crealo di nuovo","e_bk_factory":"Non disponibile prima della prima configurazione","e_bk_file":"Non è un file di backup valido","e_bk_nofile":"Nessun file di backup in attesa: caricalo di nuovo","e_bk_pending":"Aggiornamento firmware in corso o in verifica: riprova più tardi","e_bk_prod":"Il backup è di un altro prodotto","e_bk_pwd":"Password sbagliata o file danneggiato: non è cambiato nulla","e_bk_pwd_len":"La password deve avere da {min} a {max} caratteri","e_bk_pwfmt":"Il backup contiene password in una forma che questo firmware non accetta: nulla è stato cambiato","e_bk_ram":"Memoria libera insufficiente: riavvia il dispositivo e riprova","e_bk_size":"File troppo grande: non è un backup","e_bk_val":"Valore non valido nel backup ({it}): non è cambiato nulla","e_bk_valves":"Ci sono valvole aperte: chiudile prima","e_bk_var":"Il backup viene da un altro modello di scheda: nulla è stato cambiato","e_bk_ver":"Formato del backup non supportato da questo firmware","e_buzzer":"Impostazione del suono di allarme non valida (con la fascia di silenzio, inizio e fine devono essere diversi)","e_clock":"Ora del telefono non valida","e_clock_valid":"L’ora è già valida (sincronizzata dalla rete)","e_confirm":"Scrivi FACTORY per confermare","e_csrf":"Richiesta rifiutata: ricarica la pagina","e_cur_req":"Inserisci la password attuale","e_curpwd":"Password attuale errata","e_days":"Giorni non validi","e_dns1":"DNS 1 non valido","e_dns2":"DNS 2 non valido","e_dur":"Durata non valida","e_eco_nocand":"Nessun nuovo indirizzo del gateway da accettare","e_eco_nodump":"Nessun invio da un gateway Ecowitt dall’ultimo riavvio","e_ent":"Entità non valida (es. sensor.pioggia_24h)","e_etr":"Riferimento tra {lim_etr_lo} e {lim_etr_hi} mm","e_factory":"Dispositivo in prima configurazione: completa prima la configurazione","e_from":"Primo giorno di «ogni N giorni» non valido","e_fw_busy":"Un’altra operazione è in corso: riprova tra poco","e_fw_debug_auto":"Una build da sviluppatore non installa aggiornamenti automaticamente: scegli Notifica o Off","e_fw_force":"Questa versione va confermata nell’app","e_fw_img":"Aggiornamento rifiutato: immagine non adatta a questo dispositivo","e_fw_key":"Aggiornamento rifiutato: la firma non corrisponde alla chiave di questo dispositivo (immagine firmata con un’altra chiave, per esempio una build di test, o modificata dopo la firma)","e_fw_mem":"Memoria libera insufficiente in questo momento: riprova tra un minuto","e_fw_min":"Aggiornamento rifiutato: questo prodotto non accetta un file di versione precedente alla {min}","e_fw_none":"Nessun aggiornamento disponibile: verifica di nuovo","e_fw_off":"Aggiornamento da internet spento","e_fw_old":"Aggiornamento rifiutato: il file non ha una versione del firmware leggibile","e_fw_rejected":"Questa versione è stata scartata","e_fw_sig":"Aggiornamento rifiutato: trailer della firma mal formato (file corrotto)","e_fw_timeout":"Aggiornamento non verificato in tempo (dispositivo occupato): caricalo di nuovo","e_fw_unsigned":"Aggiornamento rifiutato: immagine non firmata. Le release accettano solo firmware firmati dal produttore; un firmware proprio si installa via USB.","e_fw_window":"Non ora: valvole aperte, un programma entro 10 minuti o una pausa per vento","e_fw_write":"Aggiornamento fallito in scrittura: il dispositivo tiene il firmware attuale","e_generic":"Errore: {err}","e_gw":"Gateway non valido","e_gw_subnet":"Il gateway non è nella stessa sottorete","e_https_down":"La connessione sicura (HTTPS) non è attiva: ora le password non si possono inviare. Riprova tra un minuto; se continua, riavvia il dispositivo","e_https_required":"Questa modifica richiede la connessione sicura: apri la pagina in https","e_ip":"Indirizzo IP non valido","e_ip_gw":"IP e gateway coincidono","e_ip_host":"IP non utilizzabile in questa sottorete","e_label":"Nome zona troppo lungo: al massimo {lim_lbl} byte (lettere accentate ed emoji ne occupano più di uno)","e_label_req":"Inserisci un nome","e_lang":"Lingua non supportata","e_lat":"Latitudine tra {lim_lat_lo} e {lim_lat_hi}","e_limit":"Programma rifiutato: più di 3 zone aperte insieme","e_limit_at":"Programma rifiutato: {count} zone aperte insieme (massimo 3) · {when} {from}–{to} · {zones}","e_locked":"Troppe password errate da questo indirizzo: riprova tra {t}.","e_log_io":"Impossibile leggere il registro dalla memoria del dispositivo: riprova; se continua, riavvia il dispositivo","e_lon":"Longitudine tra {lim_lon_lo} e {lim_lon_hi}","e_lost":"Questa pagina ha perso il dispositivo: ricaricala. Se il browser chiede di nuovo di accettare il certificato, accettalo; se la pagina non si apre, controlla che il dispositivo sia acceso","e_manmax":"Tempo massimo manuale: da {lim_man_lo} a {lim_man_hi} minuti","e_mask":"Subnet mask non valida","e_mem":"Memoria del dispositivo insufficiente: riprova tra poco","e_met":"Impostazioni meteo non valide","e_meth":"Metodo di irrigazione non valido","e_mode":"Modo di ripetizione non valido","e_n":"Intervallo «ogni N giorni» non valido","e_name":"Nome dispositivo: al massimo {lim_name} byte (lettere accentate ed emoji ne occupano più di uno), senza caratteri di controllo","e_net":"Il dispositivo non risponde: controlla la connessione e riprova","e_no_clock":"Ogni N giorni richiede una data di inizio: l’orologio del dispositivo non è impostato","e_no_day":"Scegli almeno un giorno della settimana","e_no_wfb":"Nessuna rete di riserva salvata","e_no_zone":"Scegli almeno una zona","e_nodata":"Ancora nessun giorno completo di dati: riprova domani.","e_not_factory":"Configurazione già completata: ricarica la pagina","e_notrial":"Non confermata: la prova di rete è finita, vedi il suo esito.","e_nowind":"Nessuna pausa per vento in corso","e_ntf_seq":"Messaggio sconosciuto","e_ntf_wait":"Una prova è appena stata inviata: attendi qualche secondo","e_ntp":"Server NTP non valido","e_off":"Elenco di fasce da spegnere non valido","e_on":"Valore non valido per la radio Wi-Fi: accesa o spenta","e_open_limit":"Già 3 zone aperte: chiudine una prima","e_ota_busy":"Non possibile ora: aggiornamento in corso o nuovo firmware ancora in verifica","e_ota_factory":"Aggiornamento non disponibile prima della configurazione iniziale","e_ota_pv":"Aggiornamento firmware in corso o in verifica: le valvole non si possono ancora aprire","e_par_mid":"Con giorni pari o dispari la sequenza deve finire prima di mezzanotte: anticipa l’inizio o accorciala.","e_pause":"Valore di sospensione non valido: 0 o 1","e_pfx":"Prefisso non valido (per es. sensor.gw2000a)","e_plan_busy":"Il dispositivo è occupato: la modifica non è stata salvata, riprova tra poco","e_pri_open":"La rete principale non ha password: una rete aperta non può essere la riserva","e_prio":"Priorità non valida: scegli automatica, o manuale con il percorso che va per primo","e_pwd":"La password deve avere da {lim_pw_lo} a {lim_pw_hi} caratteri","e_pwd2":"Le password non coincidono","e_pwd_common":"Questa password è tra le più comuni: scegline un’altra","e_pwd_ctx":"La password non deve contenere il nome del prodotto o del dispositivo","e_r8":"Modo R8 non valido","e_rate":"Troppi tentativi: attendi un momento e riprova.","e_role":"Operazione riservata all’installatore","e_rtc":"Orologio RTC non rilevato: Senza rete non disponibile","e_rtcsim":"Modalità RTC non valida","e_seq":"Sequenza delle zone non valida","e_sl_addr":"Indirizzo della parabola non valido: un indirizzo IPv4, o vuoto per automatico","e_sl_key":"Impostazione Starlink sconosciuta","e_sl_val":"Valore fuori intervallo per questa impostazione Starlink","e_slot":"Programma non valido","e_slot_item":"Voce di programma non valida","e_solo":"Non disponibile in Senza rete","e_srv_busy":"Il dispositivo è occupato con un’altra richiesta: riprova tra poco","e_ssid":"Inserisci il nome della rete","e_sta_key":"La password della rete in uso non si può rileggere, quindi una prova non riuscita non potrebbe tornarci: non è stato cambiato nulla.","e_start":"Ora di inizio non valida","e_step":"Passo della configurazione non riconosciuto: ricarica la pagina","e_thr":"Soglia non valida ({lim_thr_lo}–{lim_thr_hi})","e_timeout":"Richiesta scaduta: riprova","e_tls_none":"Certificato non ancora pronto","e_too_big":"Richiesta troppo grande","e_trial":"Prova di rete in corso","e_tz":"Fuso orario non valido","e_units":"Sistema di unità non valido","e_upd_id":"Componente sconosciuto: ricarica la pagina","e_upd_nocfm":"Niente da confermare: ricarica la pagina","e_upd_pol":"Modalità non disponibile in questa build","e_utf8":"Testo con codifica dei caratteri non valida (non UTF-8): non salvato","e_wfb_pwd":"Password della rete di riserva: da {lim_wpw_lo} a {lim_wpw_hi} caratteri","e_wfb_same":"La rete di riserva deve essere diversa dalla rete principale","e_wind":"Soglia fuori intervallo (0 = spenta)","e_window_closed":"Il tempo per configurare il gateway è scaduto: riavvia il gateway oppure stacca e riattacca il cavo di rete 3 volte di seguito, senza aspettare più di 20 secondi fra un passo e l’altro, poi riprova.","e_wpwd":"La password Wi-Fi deve avere da {lim_wpw_lo} a {lim_wpw_hi} caratteri (vuota per reti aperte)","e_wxp":"Scegli l’opzione della pagina meteo","e_wzone":"Zona Wi-Fi non presente nell’elenco del dispositivo","e_zone":"Zona non valida","empty":"Slot vuoto","es_bgt":"Temperatura di globo","es_calc":"calcolato","es_cap":"Condensatore","es_co2":"CO₂","es_co2d":"CO₂ media 24 h","es_co2i":"CO₂ console","es_co2id":"CO₂ console media 24 h","es_cons":"Console","es_depth":"Livello acqua","es_dp":"Punto di rugiada","es_g_air":"Qualità dell’aria","es_g_bat":"Batterie","es_g_ch":"Canali extra","es_g_in":"Interno (gateway)","es_g_oth":"Altri sensori","es_g_out":"Esterno","es_g_rain":"Pioggia","es_g_soil":"Suolo e foglie","es_g_unk":"Altri campi","es_g_wind":"Vento","es_in_h":"Misurati dal sensore del gateway, in casa: solo informativi, mai usati per la regolazione meteo.","es_leak":"Perdita d’acqua","es_leak_n":"asciutto","es_leak_y":"perdita!","es_ltd":"Distanza fulmine","es_ltn":"Fulmini rilevati","es_ltt":"Ultimo fulmine","es_lux":"Illuminamento","es_lw":"Bagnatura fogliare","es_no":"no","es_pm":"Particolato","es_pm25":"PM2.5","es_pm25d":"PM2.5 media 24 h","es_pmd":"Particolato media 24 h","es_r1":"Ultima ora","es_rd":"Oggi","es_re":"Evento","es_rm":"Mese","es_rnow":"Piove adesso","es_rr":"Intensità","es_rt":"Totale","es_rw":"Settimana","es_ry":"Anno","es_sec":"Conducibilità del suolo","es_sm":"Umidità del suolo","es_st":"Temperatura del suolo","es_tf":"Temperatura percepita","es_uv":"Indice UV","es_vpd":"Deficit di pressione di vapore","es_wbgt":"WBGT","es_wc":"Wind chill","es_wd10":"Direzione media 10 min","es_wg":"Raffica","es_wgx":"Raffica massima di oggi","es_ws10":"Velocità media 10 min","es_yes":"sì","every_n":"Ogni","find":"Trova dispositivo","find_ok":"LED e cicalino attivi per 10 s","from":"A partire da","fw":"Firmware","fw_cur":"Versione installata","fw_err":"Aggiornamento non riuscito: {err}","fwm_auto":"Automatico","fwm_ntf":"Solo avviso","fwm_off":"Spento","fwn":"Aggiornamento da internet","fwn_av":"Disponibile la versione {ver}","fwn_avm":"Disponibile la versione {ver} (solo installazione manuale)","fwn_check":"Verifica aggiornamenti","fwn_chk":"Verifica in corso…","fwn_go":"Installa {ver}","fwn_inst":"Installazione in corso…","fwn_last":"Ultima verifica","fwn_notes":"Note di rilascio","fwn_off":"Aggiornamento da internet spento: nessun controllo.","fwn_ok":"Aggiornato","fwn_rej_rb":"Disponibile la versione {ver}, scartata dopo un aggiornamento fallito","fwn_ver":"Aggiornamento in verifica: attendi circa un minuto.","g":"Giornata","h":"h","h_man":"a mano (web app, HA)","h_met":"meteo","h_none":"Nessuna registrazione per questo giorno.","h_o10":"saltata: zone piene","h_o11":"chiusa: vento","h_o12":"saltata: vento","h_o13":"chiusa: sospesi","h_o14":"saltata: salto dell’orologio","h_o2":"fermata a mano","h_o3":"chiusa: pioggia","h_o4":"Chiudi tutte","h_o5":"limite manuale","h_o6":"aggiornamento firmware","h_o7":"interrotta: riavvio o blackout","h_o8":"saltata: pioggia","h_o9":"saltata: in pausa","h_part":"Storico parziale: il giorno era pieno, le prime registrazioni sono state sovrascritte.","h_real":"irrigato davvero","h_res":"ripresa","h_web":"web app","in_prog":"in corso","ip":"Indirizzo IP","lk_bans":"Indirizzi bloccati","lk_e_cert_regen":"Certificato rigenerato","lk_e_fail":"Password errata","lk_e_lock":"Bloccato","lk_e_logout":"Uscita","lk_e_ok":"Accesso","lk_e_pwd_change":"Password cambiata","lk_e_refused":"Rifiutato durante il blocco","lk_e_unlock":"Sbloccato","lk_fails":"Password errate dall’avvio","lk_nob":"Nessun indirizzo bloccato","lk_noev":"Ancora nessun evento","lk_t":"Tentativi di accesso","loading":"Caricamento…","m_alt":"Altitudine","m_batt":"Batteria array di sensori","m_batt_low":"scarica","m_batt_ok":"ok","m_cal":"Calibra","m_data":"Dati","m_days":"{count} giorni","m_eco":"Ecowitt","m_eco_none":"Non abbinato","m_eco_rx":"Ultimo invio","m_et0y":"ET0 di ieri","m_etr":"ET0 di riferimento (100 %)","m_etr_h":"Evapotraspirazione giornaliera per cui le durate programmate sono giuste: {ref} è una tipica giornata estiva. Calibra la ricava dagli ultimi giorni, così le durate di oggi restano quelle programmate.","m_f":"Fattore del prato di riferimento","m_fao":"Completo","m_ha":"Home Assistant","m_harg":"Semplice","m_hist":"Ultimi giorni","m_lat":"Latitudine","m_lon":"Longitudine","m_meth":"Adattamento delle durate","m_none":"Nessuna","m_o_d":"predefinita","m_o_h":"Home Assistant","m_o_m":"manuale","m_o_p":"pressione della stazione","m_o_t":"fuso orario","m_off":"Spento","m_pa":"Pressione assoluta","m_pfx":"Prefisso della stazione meteo (Home Assistant)","m_pr":"Pressione relativa","m_psl":"Pressione al livello del mare","m_pt_beds":"Aiuole, fiori, arbusti, siepi","m_pt_cool":"Prato microterme","m_pt_dry":"Mediterranee, basso consumo","m_pt_none":"Non adattare","m_pt_tree":"Alberi e frutteto","m_pt_veg":"Orto","m_pt_warm":"Prato macroterme","m_q_fb":"stimati: {list}","m_q_missing":"dati insufficienti: durate invariate","m_r24":"Pioggia ultime 24 h","m_rain_eco":"Il salto pioggia usa il gateway Ecowitt (card Meteo).","m_res":"Oggi","m_rh":"Umidità","m_rs":"Radiazione solare","m_sh":"Riparata dalla pioggia","m_t":"Temperatura","m_u":"Vento","m_wx":"Riparata dal vento","min":"min","mixed":"Modificato per zona","mmax":"Tempo massimo irrigazione manuale","moon":"Luna","moon_0":"Luna nuova","moon_1":"Luna crescente","moon_2":"Primo quarto","moon_3":"Gibbosa crescente","moon_4":"Luna piena","moon_5":"Gibbosa calante","moon_6":"Ultimo quarto","moon_7":"Luna calante","moon_il":"Illuminazione lunare","msg_bk_giveup":"Non è stato possibile completare il ripristino: controlla le impostazioni.","msg_bk_made":"Backup creato.","msg_bk_omit":"Backup creato senza {it}: la sua password non è leggibile. Il ripristino lascia quella del dispositivo.","msg_bk_part":"Ripristino interrotto: solo parte delle impostazioni è stata scritta. Ripeti il ripristino.","msg_bk_refused":"Ripristino rifiutato, nulla è stato modificato: {it}.","msg_bk_restored":"Backup ripristinato.","msg_bk_skip":"Ripristino: {n, plural, one {# valore non ripristinato} other {# valori non ripristinati}} ({sec}).","msg_eco_batt":"Un sensore della stazione meteo segnala la batteria scarica.","msg_eco_batt_ok":"Batterie della stazione meteo di nuovo a posto dopo {min} min.","msg_eco_ip":"Indirizzo del gateway meteo {ip}: {why}.","msg_fw_available":"È disponibile la versione firmware {v}.","msg_fw_check_error":"Impossibile leggere il canale degli aggiornamenti: {err}.","msg_fw_check_refused":"Controllo firmware da Home Assistant rifiutato. {why}","msg_fw_error":"Aggiornamento firmware non riuscito: {err}.","msg_fw_install_refused":"Installazione firmware rifiutata. {why}","msg_fw_installed":"Versione firmware {v} installata.","msg_fw_mode_refused":"Modalità di aggiornamento firmware da Home Assistant rifiutata. {why}","msg_fw_refused":"Caricamento firmware da {ip} rifiutato. {e}","msg_fw_rejected":"Versione firmware {v} scartata: {why}.","msg_fw_rollback":"La versione firmware {v} non è partita: il dispositivo è tornato alla versione precedente.","msg_fw_unpublished":"Il canale degli aggiornamenti non pubblica ancora nulla per questo dispositivo.","msg_fw_unsigned":"Firmware non firmato accettato da {ip} (modalità sviluppatore).","msg_ha_buzzer_refused":"Impostazione del suono d’allarme da Home Assistant rifiutata. {why}","msg_ha_calib_refused":"Calibrazione da Home Assistant rifiutata. {why}","msg_ha_etr_refused":"ET0 di riferimento da Home Assistant rifiutata. {why}","msg_ha_lost":"Home Assistant è disconnesso.","msg_ha_lost_ok":"Home Assistant di nuovo connesso dopo {min} min.","msg_http_busy":"Porta {port}: {n} richieste con risposta «dispositivo occupato» mentre l’altra porta gestiva una richiesta lunga (come il caricamento di un aggiornamento).","msg_irr_aux_refused":"Comando Aux rifiutato. {why}","msg_irr_close_all":"Zona {z} chiusa da «Chiudi tutto» dopo {min} min.","msg_irr_daily":"Ieri: {runs, plural, one {# irrigazione} other {# irrigazioni}}, {min} min, {skips} saltate.","msg_irr_interrupted":"Zona {z} interrotta dopo {min} min: il dispositivo si è riavviato mentre era aperta.","msg_irr_limit_closed":"Zona {z} chiusa dopo {min} min: raggiunto il limite dell’apertura manuale.","msg_irr_manual_full":"Zona {z} non aperta: troppe zone già aperte.","msg_irr_never_runs":"Zona {z}, programma {s}: è abilitato ma non può mai partire. {why}","msg_irr_never_runs_ok":"Tutti i programmi abilitati possono di nuovo partire (dopo {min} min).","msg_irr_ota_closed":"Zona {z} chiusa dopo {min} min: aggiornamento firmware.","msg_irr_overlap":"I programmi aprono insieme più zone del consentito: alcuni avvii attenderanno o saranno saltati.","msg_irr_overlap_ok":"I programmi non aprono più troppe zone insieme (dopo {min} min).","msg_irr_pause_closed":"Zona {z} chiusa dopo {min} min: programmi in pausa.","msg_irr_rain_closed":"Zona {z} chiusa dopo {min} min: pioggia oltre la soglia.","msg_irr_rapid_ok":"Impostazione rapida applicata al programma {s}: {n, plural, one {# zona} other {# zone}}.","msg_irr_rapid_refused":"Impostazione rapida del programma {s} rifiutata. {why}","msg_irr_set_slot":"Zona {z}, programma {s} impostato.","msg_irr_set_slot_refused":"Zona {z}, programma {s} rifiutato. {why}","msg_irr_skip_full":"Zona {z}, programma {s} saltato: troppe zone già aperte.","msg_irr_skip_jump":"Zona {z}, programma {s} saltato: l’orologio ha scavalcato l’orario di avvio.","msg_irr_skip_pause":"Zona {z}, programma {s} saltato: programmi in pausa.","msg_irr_skip_rain":"Zona {z}, programma {s} saltato: pioggia oltre la soglia.","msg_irr_skip_wind":"Zona {z}, programma {s} saltato: vento oltre la soglia.","msg_irr_slot_refused":"Zona {z}, programma {s}: modifica di «{f}» rifiutata. {why}","msg_irr_wait_line":"Zona {z}, programma {s} in attesa: parte quando un’altra zona si chiude.","msg_irr_wind_closed":"Zona {z} chiusa dopo {min} min: vento oltre la soglia.","msg_irr_wind_ignore_refused":"Ignora vento da Home Assistant rifiutato. {why}","msg_irr_zone_done":"Zona {z} terminata dopo {min} min.","msg_irr_zone_open":"Zona {z} aperta ({src}).","msg_irr_zone_refused":"Zona {z} non aperta. {why}","msg_irr_zone_stop":"Zona {z} chiusa a mano dopo {min} min.","msg_log_cleared":"Registro svuotato dall’installatore: i messaggi precedenti sono stati cancellati.","msg_log_dropped":"{n} messaggi non sono stati salvati nel registro: in questo punto la cronologia ha un vuoto.","msg_log_fmt":"Trovato un registro in un formato precedente (versione {v}), messo da parte: i messaggi precedenti non sono mostrati.","msg_log_no_part":"Il dispositivo non ha spazio per il registro nella sua memoria: i messaggi si perdono a ogni riavvio. Reinstalla il firmware via cavo per risolvere.","msg_met_method_invalid":"Metodo di irrigazione scritto da Home Assistant rifiutato: non valido.","msg_met_over":"Soglia superata: {what}.","msg_met_prefix_invalid":"Prefisso meteo scritto da Home Assistant rifiutato. {why}","msg_met_rain_bad":"Il valore di pioggia non è utilizzabile: il salto per pioggia è ignorato.","msg_met_rain_bad_ok":"Valore di pioggia di nuovo utilizzabile dopo {min} min.","msg_met_rain_invalid":"Entità pioggia scritta da Home Assistant rifiutata. {why}","msg_met_rain_old":"Dato di pioggia assente o troppo vecchio: il salto per pioggia è ignorato.","msg_met_rain_old_ok":"Dato di pioggia tornato dopo {min} min.","msg_met_rain_unit":"La sorgente di pioggia ha un’unità non accettata: il valore è ignorato.","msg_met_rain_unit_ok":"Unità della pioggia di nuovo accettata dopo {min} min.","msg_met_wind_old":"Dato del vento assente o troppo vecchio: la pausa per vento è ignorata.","msg_met_wind_old_ok":"Dato del vento tornato dopo {min} min.","msg_met_wxp_changed":"Accesso alla pagina meteo cambiato ({how}): {v}.","msg_net_addr_ko":"{if}: collegato, ma senza indirizzo: {why}.","msg_net_addr_ko_ok":"{if}: indirizzo ricevuto dopo {min} min.","msg_net_addr_lease":"Il router ha dato al dispositivo un nuovo indirizzo: {old} → {new}. Le pagine aperte su {old} devono passare a {new} o al nome del dispositivo.","msg_net_ap_off":"Hotspot di recupero chiuso: {why}.","msg_net_ap_on":"Hotspot di recupero acceso: il dispositivo si raggiunge collegandosi alla sua rete Wi-Fi.","msg_net_ap_on_ok":"Hotspot di recupero spento dopo {min} min.","msg_net_ap_why":"Hotspot di recupero aperto: {why}.","msg_net_back":"Internet passa di nuovo tramite {to}.","msg_net_back_ko":"Rientro dalla riserva rifiutato: {why}. Il dispositivo resta sulla riserva.","msg_net_back_ok":"Rientrato sulla rete Wi-Fi principale dalla riserva.","msg_net_eth_lost":"Cavo: nessun collegamento. Controlla il cavo di rete e la porta dello switch o del router.","msg_net_eth_lost_ok":"Cavo: collegamento tornato dopo {min} min.","msg_net_failover":"Internet ora passa tramite {to} invece che tramite {from}.","msg_net_fallback":"Rete Wi-Fi principale non raggiungibile: il dispositivo ora usa la rete Wi-Fi di riserva. Controlla l’access point della rete principale.","msg_net_fallback_ok":"Di nuovo sulla rete Wi-Fi principale dopo {min} min su quella di riserva.","msg_net_inet_lost":"Internet non raggiungibile tramite {via}: {why}.","msg_net_inet_lost_ok":"Internet di nuovo raggiungibile tramite {via} dopo {min} min.","msg_net_link":"{if}: collegamento {up}.","msg_net_lost":"Nessuna connessione di rete: nessuna interfaccia del dispositivo è collegata. Controlla che il router sia acceso e che il cavo o il segnale Wi-Fi arrivino al dispositivo.","msg_net_lost_ok":"Connessione di rete tornata dopo {min} min.","msg_net_profile_ko":"Le impostazioni per {con} non sono state salvate: {why}. Restano in uso le precedenti.","msg_net_swap":"Reti Wi-Fi principale e di riserva scambiate.","msg_net_swap_fix":"Uno scambio delle reti Wi-Fi interrotto da un riavvio è stato completato all’avvio.","msg_net_swap_save_ko":"Lo scambio non si è potuto salvare: non è cambiato nulla.","msg_net_swap_untried":"Reti Wi-Fi principale e di riserva scambiate senza prova: {why}.","msg_net_trial_cancel":"Modifica di rete annullata: sono tornate in uso le impostazioni precedenti.","msg_net_trial_inet":"Le nuove impostazioni di rete si collegano alla rete locale, ma Internet non è raggiungibile. Controlla gli indirizzi di gateway e DNS.","msg_net_trial_ko":"Le nuove impostazioni di rete non si sono collegate: {why}. Sono tornate in uso le precedenti.","msg_net_trial_ok":"Nuove impostazioni di rete confermate e in uso.","msg_net_trial_to":"Le nuove impostazioni di rete non sono state confermate in tempo: sono tornate in uso le precedenti. Per tenerle, riapri la pagina al nuovo indirizzo e conferma prima della scadenza.","msg_net_try":"{if}: collegamento verso {slot} in corso.","msg_net_try_ko":"{if}: collegamento verso {slot} non riuscito: {why} (codice {rc}).","msg_net_try_rep":"{if}: collegamento verso {slot} ancora non riuscito dopo {n} tentativi: {why}.","msg_net_up":"{if}: collegamento verso {slot} riuscito, indirizzo {how}.","msg_net_wfb_del":"Rete Wi-Fi di riserva rimossa: il dispositivo ora usa solo la rete principale.","msg_net_wfb_set":"Rete Wi-Fi di riserva salvata: il dispositivo la usa quando la principale non è raggiungibile.","msg_ntf_test":"Messaggio di prova.","msg_sec_cert":"Il certificato HTTPS è stato rigenerato.","msg_sec_key_new":"La chiave HTTPS è cambiata: i browser mostreranno di nuovo l’avviso. Nuova impronta: {fp}","msg_sec_lock":"Indirizzo {ip} bloccato per {s} s dopo password errate.","msg_sec_login_ko":"Password errata da {ip}.","msg_sec_login_ok":"Accesso come {role} da {ip}.","msg_sec_login_unk":"Accesso rifiutato da {ip}: account inesistente.","msg_sec_logout":"Uscita ({role}).","msg_sec_pwd":"La password dell’installatore è stata cambiata.","msg_sec_pwd_rec":"La password installatore è stata sostituita attraverso la finestra di recupero, da {ip}.","msg_sec_rec_end":"Finestra di recupero chiusa senza essere usata.","msg_sec_rec_open":"Finestra di recupero aperta ({how}): finché non si chiude, dalla rete locale si può impostare una nuova password installatore.","msg_sec_refused":"{n, plural, one {# richiesta rifiutata} other {# richieste rifiutate}} da {ip} durante il blocco.","msg_sec_save_ko":"Impossibile salvare gli indirizzi bloccati: un riavvio dimentica i blocchi recenti.","msg_sec_show":"Un segreto memorizzato è stato mostrato ({what}), richiesta da {ip}.","msg_sec_unlock":"Blocco terminato: {ip}.","msg_sec_upwd":"La password dell’utente è stata cambiata da: {role}.","msg_setup_wzone":"Regole Wi-Fi di {z} applicate: la radio le conferma.","msg_setup_wzone_ko":"Regole Wi-Fi di {z} non applicate: la radio resta su quelle di {r}.","msg_sl_addr":"Indirizzo della parabola Starlink: {how}.","msg_sl_al_dish_water":"Parabola Starlink: acqua rilevata nella parabola.","msg_sl_al_dish_water_ok":"Parabola Starlink: acqua rilevata nella parabola, finito dopo {min} min.","msg_sl_al_install_pending":"Parabola Starlink: aggiornamento in attesa di installazione.","msg_sl_al_install_pending_ok":"Parabola Starlink: aggiornamento in attesa di installazione, finito dopo {min} min.","msg_sl_al_is_heating":"Parabola Starlink: in riscaldamento (scioglimento neve).","msg_sl_al_is_heating_ok":"Parabola Starlink: in riscaldamento (scioglimento neve), finito dopo {min} min.","msg_sl_al_low_motor_current":"Parabola Starlink: corrente dei motori bassa.","msg_sl_al_low_motor_current_ok":"Parabola Starlink: corrente dei motori bassa, finito dopo {min} min.","msg_sl_al_lower_signal":"Parabola Starlink: segnale più basso del previsto.","msg_sl_al_lower_signal_ok":"Parabola Starlink: segnale più basso del previsto, finito dopo {min} min.","msg_sl_al_mast_not_vertical":"Parabola Starlink: palo non verticale.","msg_sl_al_mast_not_vertical_ok":"Parabola Starlink: palo non verticale, finito dopo {min} min.","msg_sl_al_motors_stuck":"Parabola Starlink: motori bloccati.","msg_sl_al_motors_stuck_ok":"Parabola Starlink: motori bloccati, finito dopo {min} min.","msg_sl_al_no_eth_link":"Parabola Starlink: nessun collegamento Ethernet.","msg_sl_al_no_eth_link_ok":"Parabola Starlink: nessun collegamento Ethernet, finito dopo {min} min.","msg_sl_al_obs_map_reset":"Parabola Starlink: mappa delle ostruzioni azzerata.","msg_sl_al_obs_map_reset_ok":"Parabola Starlink: mappa delle ostruzioni azzerata, finito dopo {min} min.","msg_sl_al_obstructed":"Parabola Starlink: vista del cielo ostruita.","msg_sl_al_obstructed_ok":"Parabola Starlink: vista del cielo ostruita, finito dopo {min} min.","msg_sl_al_power_save_idle":"Parabola Starlink: in sospensione (risparmio energetico).","msg_sl_al_power_save_idle_ok":"Parabola Starlink: in sospensione (risparmio energetico), finito dopo {min} min.","msg_sl_al_psu_throttle":"Parabola Starlink: alimentatore rallentato dal calore.","msg_sl_al_psu_throttle_ok":"Parabola Starlink: alimentatore rallentato dal calore, finito dopo {min} min.","msg_sl_al_router_water":"Parabola Starlink: acqua rilevata nel router Starlink.","msg_sl_al_router_water_ok":"Parabola Starlink: acqua rilevata nel router Starlink, finito dopo {min} min.","msg_sl_al_slow_eth":"Parabola Starlink: collegamento Ethernet lento.","msg_sl_al_slow_eth_100":"Parabola Starlink: collegamento Ethernet a 100 Mb/s.","msg_sl_al_slow_eth_100_ok":"Parabola Starlink: collegamento Ethernet a 100 Mb/s, finito dopo {min} min.","msg_sl_al_slow_eth_ok":"Parabola Starlink: collegamento Ethernet lento, finito dopo {min} min.","msg_sl_al_telem_stale":"Parabola Starlink: telemetria dell’antenna non aggiornata.","msg_sl_al_telem_stale_ok":"Parabola Starlink: telemetria dell’antenna non aggiornata, finito dopo {min} min.","msg_sl_al_thermal_shutdown":"Parabola Starlink: spenta per surriscaldamento.","msg_sl_al_thermal_shutdown_ok":"Parabola Starlink: spenta per surriscaldamento, finito dopo {min} min.","msg_sl_al_thermal_throttle":"Parabola Starlink: rallentata dal calore.","msg_sl_al_thermal_throttle_ok":"Parabola Starlink: rallentata dal calore, finito dopo {min} min.","msg_sl_al_unexpected_location":"Parabola Starlink: posizione inattesa.","msg_sl_al_unexpected_location_ok":"Parabola Starlink: posizione inattesa, finito dopo {min} min.","msg_sl_al_upsu_port_slow":"Parabola Starlink: porta router dell’alimentatore lenta.","msg_sl_al_upsu_port_slow_ok":"Parabola Starlink: porta router dell’alimentatore lenta, finito dopo {min} min.","msg_sl_cfg_ko":"Impostazione Starlink {k} non cambiata ({e}).","msg_sl_cfg_ok":"Impostazione Starlink {k} cambiata: {v}.","msg_sl_dis_account_disabled":"Servizio Starlink disattivato: account Starlink disattivato.","msg_sl_dis_account_disabled_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_aviation":"Servizio Starlink disattivato: limiti aeronautici in vigore.","msg_sl_dis_aviation_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_blocked_area":"Servizio Starlink disattivato: zona non servita.","msg_sl_dis_blocked_area_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_blocked_country":"Servizio Starlink disattivato: paese non servito.","msg_sl_dis_blocked_country_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_cell_disabled":"Servizio Starlink disattivato: cella del servizio disattivata.","msg_sl_dis_cell_disabled_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_in_ocean":"Servizio Starlink disattivato: in mare senza un piano marittimo.","msg_sl_dis_in_ocean_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_moving_too_fast":"Servizio Starlink disattivato: in movimento troppo veloce per il piano.","msg_sl_dis_moving_too_fast_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_no_active_account":"Servizio Starlink disattivato: nessun account Starlink attivo.","msg_sl_dis_no_active_account_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_other":"Servizio Starlink disattivato: {c}.","msg_sl_dis_other_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_outside_home":"Servizio Starlink disattivato: fuori dalla regione del piano.","msg_sl_dis_outside_home_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_overage_sandbox":"Servizio Starlink disattivato: dati del piano esauriti.","msg_sl_dis_overage_sandbox_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_roam_restricted":"Servizio Starlink disattivato: roaming non consentito dal piano.","msg_sl_dis_roam_restricted_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_too_far":"Servizio Starlink disattivato: troppo lontana dall’indirizzo del servizio.","msg_sl_dis_too_far_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_unknown_location":"Servizio Starlink disattivato: posizione non nota alla parabola.","msg_sl_dis_unknown_location_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_dis_unsupported_version":"Servizio Starlink disattivato: firmware della parabola non più supportato.","msg_sl_dis_unsupported_version_ok":"Servizio Starlink di nuovo attivo dopo {min} min.","msg_sl_enum_unknown":"Campo Starlink {f}: valore sconosciuto {n}.","msg_sl_field":"Campo Starlink {f} assente in questo firmware della parabola: non mostrato.","msg_sl_found":"Parabola Starlink trovata ({how}, tramite {via}).","msg_sl_fw":"Firmware della parabola Starlink {v}.","msg_sl_lost":"La parabola Starlink non risponde.","msg_sl_lost_ok":"La parabola Starlink risponde di nuovo dopo {min} min.","msg_sl_ob_na":"Questo firmware della parabola non invia la mappa del cielo.","msg_sl_ob_nd":"La parabola non ha ancora mappato il cielo.","msg_sl_ob_now":"La parabola è ostruita in questo momento.","msg_sl_ob_ns":"La parabola invia la mappa del cielo ma non i dati di ostruzione.","msg_sl_ob_obs":"Degli ostacoli interrompono la vista del cielo della parabola.","msg_sl_ob_ok":"La parabola non vede ostacoli.","msg_sl_out_actuator":"Connessione Starlink assente: motori in movimento.","msg_sl_out_actuator_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_out_booting":"Connessione Starlink assente: avvio.","msg_sl_out_booting_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_out_cable_test":"Connessione Starlink assente: test del cavo.","msg_sl_out_cable_test_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_out_inhibit_rf":"Connessione Starlink assente: radio inibita.","msg_sl_out_inhibit_rf_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_out_no_downlink":"Connessione Starlink assente: nessun segnale in ricezione.","msg_sl_out_no_downlink_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_out_no_pings":"Connessione Starlink assente: nessuna risposta dalla rete.","msg_sl_out_no_pings_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_out_no_sats":"Connessione Starlink assente: nessun satellite.","msg_sl_out_no_sats_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_out_no_schedule":"Connessione Starlink assente: nessuna pianificazione satelliti.","msg_sl_out_no_schedule_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_out_obstructed":"Connessione Starlink assente: ostruzione.","msg_sl_out_obstructed_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_out_other":"Connessione Starlink assente: {c}.","msg_sl_out_other_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_out_sky_search":"Connessione Starlink assente: ricerca del cielo.","msg_sl_out_sky_search_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_out_sleeping":"Connessione Starlink assente: sospensione (risparmio energetico).","msg_sl_out_sleeping_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_out_stowed":"Connessione Starlink assente: a riposo.","msg_sl_out_stowed_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_out_thermal_shutdown":"Connessione Starlink assente: surriscaldamento.","msg_sl_out_thermal_shutdown_ok":"Connessione Starlink tornata dopo {min} min.","msg_sl_overage":"Velocità Starlink limitata: dati oltre il piano.","msg_sl_overage_ok":"Limite di velocità Starlink tolto dopo {min} min.","msg_sl_proto_ko":"I campi della parabola Starlink non si possono leggere ({e}).","msg_sl_proto_ko_ok":"I campi della parabola Starlink si leggono di nuovo dopo {min} min.","msg_sl_proto_res":"Campi della parabola Starlink letti (API {v}).","msg_sl_pt_ccw":"Ruota la parabola di {d}° in senso antiorario.","msg_sl_pt_conv":"La parabola sta ancora affinando il proprio orientamento (incertezza {unc}°).","msg_sl_pt_cw":"Ruota la parabola di {d}° in senso orario.","msg_sl_pt_down":"Abbassa il puntamento della parabola di {d}°.","msg_sl_pt_flat":"La parabola è allineata ma troppo piatta.","msg_sl_pt_flat2":"La parabola è allineata ma piatta in modo critico.","msg_sl_pt_move":"La parabola si sta muovendo con i suoi motori.","msg_sl_pt_na":"Questo firmware della parabola non invia i dati di puntamento.","msg_sl_pt_nv":"La parabola non conosce ancora il proprio orientamento ({est}).","msg_sl_pt_off":"La parabola non è allineata.","msg_sl_pt_ok":"La parabola è allineata.","msg_sl_pt_up":"Alza il puntamento della parabola di {d}°.","msg_sl_raw_trunc":"Dati grezzi tagliati a {kib} KiB: la parabola ha inviato più di quanto il gateway mostra.","msg_sl_reboot_soon":"La parabola Starlink si riavvia per un aggiornamento tra {in} min: la connessione cade per qualche minuto.","msg_sl_reboot_soon_ok":"Il riavvio programmato della parabola Starlink è concluso ({min} min).","msg_sl_selftest":"Autotest della parabola Starlink fallito ({c}).","msg_sl_selftest_ok":"Autotest della parabola Starlink di nuovo superato dopo {min} min.","msg_sl_sleep_soon":"La parabola Starlink va in sospensione (risparmio energetico) tra {in} min: il gateway perde questa connessione.","msg_sl_sleep_soon_ok":"La finestra di sospensione della parabola Starlink è iniziata o è stata annullata ({min} min).","msg_sl_stowed":"La parabola Starlink è in posizione di riposo: nessuna connessione.","msg_sl_stowed_ok":"La parabola Starlink è uscita dalla posizione di riposo dopo {min} min.","msg_sl_upd_disabled":"Aggiornamento della parabola Starlink: aggiornamenti disattivati.","msg_sl_upd_faulted":"Aggiornamento della parabola Starlink: aggiornamento fallito.","msg_sl_upd_fetching":"Aggiornamento della parabola Starlink: download in corso.","msg_sl_upd_idle":"Aggiornamento della parabola Starlink: inattivo.","msg_sl_upd_other":"Aggiornamento della parabola Starlink: {c}.","msg_sl_upd_post_check":"Aggiornamento della parabola Starlink: verifica dopo l’installazione.","msg_sl_upd_pre_check":"Aggiornamento della parabola Starlink: verifica prima dell’installazione.","msg_sl_upd_reboot_required":"Aggiornamento della parabola Starlink: riavvio necessario.","msg_sl_upd_writing":"Aggiornamento della parabola Starlink: installazione.","msg_sys_board_fault":"All’avvio la scheda non ha risposto del tutto: alcune sue funzioni potrebbero non funzionare.","msg_sys_boot":"Dispositivo avviato: {why} ({rr}).","msg_sys_boot_fault":"Il dispositivo si è riavviato dopo un guasto: {rr}.","msg_sys_clock_bad":"Data e ora non valide.","msg_sys_clock_bad_ok":"Data e ora di nuovo valide dopo {min} min.","msg_sys_devmode":"{on, plural, =0 {Modalità sviluppatore spenta} other {Modalità sviluppatore accesa}} da {ip}.","msg_sys_https_ko":"La connessione sicura (HTTPS) non è partita: il dispositivo è a corto di memoria. La pagina continua a funzionare in http; il dispositivo continua a riprovare da solo. Un riavvio da Sistema può ripristinarla prima.","msg_sys_https_ko_ok":"La connessione sicura (HTTPS) è di nuovo attiva (dopo {min} min).","msg_sys_pwd_rec_ko":"La password installatore NON è stata sostituita: il dispositivo non ha potuto salvare il recupero. Vale ancora la vecchia password; riapri la finestra di recupero.","msg_sys_reset_ko":"L’ultimo ripristino non ha cancellato tutte le impostazioni salvate. Ripeti il ripristino prima di consegnare il dispositivo.","msg_sys_save_ko":"Non è stato possibile scrivere un’impostazione nella memoria del dispositivo: le modifiche fatte da allora si perdono al prossimo riavvio. Scarica un backup e contatta l’assistenza se si ripete.","msg_sys_text_refused":"Testo scritto da Home Assistant rifiutato e ripristinato. {why}","msg_sys_wiped":"Le impostazioni salvate sono state cancellate prima di questo avvio: {how, plural, =1 {reset di rete e password con il tasto} =2 {ripristino di fabbrica con il tasto} =3 {ripristino di fabbrica dalla pagina} =5 {cancellazione esterna ai comandi del dispositivo (uno strumento di programmazione o il sistema dopo un guasto della memoria)} other {appartenevano a un altro prodotto}}. Se nessuno l’ha chiesto, controlla chi può accedere al dispositivo e configuralo di nuovo.","msg_upd_run_left":"{by} ha escluso {k}: il suo ultimo controllo non è riuscito.","msg_uplink_en":"{if} {on}.","msg_uplink_nolease":"Il Wi-Fi va per primo, ma non ha un indirizzo dal suo router: il traffico esce dal cavo.","msg_uplink_nolease_ok":"Il Wi-Fi ha di nuovo il suo indirizzo: il traffico esce da lì (dopo {min} min).","msg_uplink_path":"Il traffico non esce {exp} come vuole la priorità, ma da {dev}: {why}.","msg_uplink_path_ko":"Da più di un controllo il traffico esce da {dev} invece che {exp}: {why}. Controlla la priorità delle connessioni e il router.","msg_uplink_path_ko_ok":"Il traffico esce di nuovo dalla connessione attesa (dopo {min} min).","msg_uplink_path_ok":"Il traffico esce di nuovo dalla connessione attesa (dopo {min} min).","msg_uplink_prio":"Priorità di connessione: {mode}, prima {first}.","msg_uplink_refused":"Cambio di priorità rifiutato: {why}.","mw_con_ap":"l’hotspot di recupero","mw_con_eth":"il cavo","mw_con_sta":"la rete Wi-Fi principale","mw_con_wfb":"la rete Wi-Fi di riserva","mw_dev_none":"nessuna interfaccia","mw_e_check":"non confermata dalla rilettura","mw_e_dish":"rifiutata dalla parabola","mw_e_gone":"non più offerta dalla parabola","mw_e_noans":"nessuna risposta","mw_e_parse":"risposta non leggibile","mw_e_perm":"non supportato in questa versione","mw_e_refl":"la parabola ha rifiutato la richiesta dello schema","mw_e_unimpl":"richiesta sconosciuta a questo firmware della parabola","mw_err_confirm":"non è stato possibile confermare la nuova versione","mw_err_dl":"download non riuscito","mw_err_dns":"nome del server non trovato (DNS)","mw_err_http":"errore del server","mw_err_img":"immagine non valida","mw_err_manifest":"informazioni di aggiornamento non valide","mw_err_md5":"checksum non corrispondente","mw_err_mem":"memoria libera insufficiente per avviare la verifica","mw_err_net":"nessuna rete","mw_err_plat":"il dispositivo non è riuscito a verificare o avviare la nuova immagine","mw_err_power":"l’alimentazione delle valvole non si è spenta","mw_err_sig":"firma non valida","mw_err_timeout":"il server non ha risposto in tempo","mw_err_tls":"connessione sicura non riuscita","mw_exp_eth":"dal cavo","mw_exp_wifi":"dal Wi-Fi","mw_f_days":"giorni","mw_f_dur":"durata","mw_f_enable":"abilitato","mw_f_every_n":"intervallo in giorni","mw_f_from":"primo giorno","mw_f_mode":"modalità","mw_f_start":"orario di avvio","mw_first_eth":"il cavo","mw_first_wifi":"il Wi-Fi","mw_from_ap":"l’hotspot di recupero","mw_from_eth":"il cavo","mw_from_wifi":"il Wi-Fi","mw_how_auto":"automatico","mw_how_boot":"pulsante BOOT","mw_how_btn":"pulsante","mw_how_cli":"console","mw_how_dhcp":"ricevuto dal router (DHCP)","mw_how_manual":"indirizzo impostato dall’installatore","mw_how_page":"pagina delle impostazioni","mw_how_restore":"ripristino di un backup","mw_how_static":"fisso (statico)","mw_how_wizard":"configurazione iniziale","mw_if_eth":"il cavo","mw_if_wifi":"il Wi-Fi","mw_ip_all":"tutti gli indirizzi","mw_k_defer":"rinvio di 3 giorni degli aggiornamenti","mw_k_net.ssid":"la rete Wi-Fi principale","mw_k_net.wfb":"la rete Wi-Fi di riserva","mw_k_ps":"risparmio energetico","mw_k_rb_hour":"ora di riavvio per gli aggiornamenti","mw_k_snow":"modo scioglimento neve","mw_mode_auto":"automatica","mw_mode_manual":"manuale","mw_on_off":"disabilitato","mw_on_on":"abilitato","mw_role_admin":"installatore","mw_role_user":"utente","mw_rr_brownout":"calo della tensione di alimentazione","mw_rr_deepsleep":"risveglio dal sonno","mw_rr_ext":"pin di reset","mw_rr_int_wdt":"watchdog delle interruzioni","mw_rr_other":"altra causa","mw_rr_panic":"blocco del firmware","mw_rr_poweron":"accensione","mw_rr_sw":"riavvio software","mw_rr_task_wdt":"watchdog dei task","mw_rr_wdt":"watchdog","mw_slot_fb":"la rete Wi-Fi di riserva","mw_slot_lan":"la rete cablata","mw_slot_pri":"la rete Wi-Fi principale","mw_snow_ALWAYS_OFF":"sempre spento","mw_snow_ALWAYS_ON":"sempre acceso","mw_snow_AUTO":"automatico","mw_src_ha":"Home Assistant","mw_src_s1":"programma 1","mw_src_s2":"programma 2","mw_src_s3":"programma 3","mw_src_web":"a mano, dalla pagina","mw_to_ap":"l’hotspot di recupero","mw_to_eth":"il cavo","mw_to_wifi":"il Wi-Fi","mw_up_down":"assente","mw_up_up":"attivo","mw_v_public":"pagina pubblica","mw_v_station":"solo accesso stazione","mw_via_ap":"l’hotspot di recupero","mw_via_eth":"il cavo","mw_via_lan":"la rete locale","mw_via_wifi":"il Wi-Fi","mw_what_ap":"hotspot","mw_what_hakey":"chiave API","mw_what_rain":"pioggia","mw_what_wfb":"Wi-Fi di riserva","mw_what_wifi":"Wi-Fi","mw_what_wind":"vento","mw_why_accepted":"accettato dall’installatore","mw_why_ap_stop":"spento da un comando","mw_why_ap_time":"tempo scaduto","mw_why_ap_up":"il dispositivo è collegato alla rete","mw_why_ap_user":"richiesto dall’utente","mw_why_assoc":"l’access point ha rifiutato il collegamento. Può avere troppi dispositivi collegati o un filtro sui dispositivi","mw_why_auth":"l’access point non ha completato l’accesso. Controlla la password; un segnale debole dà lo stesso errore","mw_why_dev":"strumenti per sviluppatori","mw_why_dhcp":"il router non ha assegnato un indirizzo. Controlla il servizio DHCP, o imposta un indirizzo fisso","mw_why_factory":"ripristino di fabbrica","mw_why_force":"richiesto comunque dopo il controllo non riuscito della vecchia principale","mw_why_gw":"il router non ha risposto all’indirizzo di gateway inserito","mw_why_gw_ko":"il router non risponde. Controlla che sia acceso, o le impostazioni di indirizzo","mw_why_ha":"riavvio da Home Assistant","mw_why_img":"immagine non valida","mw_why_io":"non è stato possibile scriverle in memoria","mw_why_load":"il sistema non le ha accettate","mw_why_lost":"l’access point non si sente più. Controlla che sia acceso e il segnale","mw_why_metric":"la rotta predefinita dell’altra connessione ha la metrica più bassa","mw_why_network":"impostazioni di rete cambiate","mw_why_no_ap":"rete non trovata. Controlla che l’access point sia acceso e a portata, il nome della rete e che la rete sia protetta come configurato","mw_why_no_cfg":"nessuna rete configurata","mw_why_no_ext":"il router risponde, la sua connessione Internet no. Controlla il router o la linea del fornitore","mw_why_no_link":"il cavo non ha collegamento. Controlla il cavo di rete e la porta dello switch o del router","mw_why_no_net":"nessuna delle reti configurate è raggiungibile","mw_why_nogw":"la connessione attesa non ha una rotta predefinita","mw_why_noroute":"il sistema non ha un percorso verso Internet","mw_why_offline":"il dispositivo non era collegato","mw_why_other":"errore non classificato","mw_why_paired":"indirizzo fissato","mw_why_portal":"la rete chiede di accedere da una pagina web prima di dare accesso a Internet","mw_why_power":"accensione","mw_why_prod":"destinata a un altro prodotto","mw_why_product":"cambio di prodotto","mw_why_req":"riavvio richiesto","mw_why_restore":"ripristino di un backup","mw_why_rule":"una regola di instradamento manda il traffico altrove","mw_why_sec":"la rete è stata trovata, ma la sua protezione non corrisponde a quella configurata. Controlla le impostazioni di sicurezza dell’access point","mw_why_seen":"nuovo indirizzo in attesa","mw_why_setup":"fine della configurazione iniziale","mw_why_sig":"firma non valida","mw_why_test":"la verifica delle nuove impostazioni è fallita","mw_why_unknown":"causa non registrata","mw_why_update":"aggiornamento firmware","mw_why_user":"riavvio chiesto dall’utente","mw_why_weak":"la rete si sente, ma il segnale è troppo debole. Avvicina il dispositivo o l’access point","mw_why_wifi":"la rete Wi-Fi non è stata raggiunta","next":"Prossimo avvio","next_day":"Giorno successivo","next_week":"Settimana successiva","no_irr":"Nessuna irrigazione in questo giorno.","now_run":"In irrigazione","ntp":"Server NTP","offline":"Dispositivo non raggiungibile","ok":"OK","ovl":"Sovrapposizione","ovl_ban":"{count} zone aperte insieme {from}–{to}: {zones}","pause":"Sospendi programmi","paused":"Programmi sospesi","pick_date":"Scegli un giorno","pick_day":"Scegli almeno un giorno.","pick_zone":"Includi almeno una zona.","prev_day":"Giorno precedente","prev_week":"Settimana precedente","r":"Rapido","rain":"Pioggia","rain_attr":"Attributo (opzionale)","rain_badv":"Valore non numerico (entità o attributo errati?)","rain_ent":"Entità pioggia ultime 24 h (entity_id)","rain_old":"Valore vecchio di oltre 6 h: ignorato","rain_skip":"Salto pioggia","rain_thr":"Soglia","rainskip":"Avvii saltati per pioggia","rainskip_nx":"Prossimo avvio, zona riparata: {zone}, {when}.","rainskip_sh":"Le zone riparate dalla pioggia partono comunque.","restart_b":"Riavvia","rtc":"Orologio RTC","rtc_abs":"non rilevato","rtc_bad":"presente, ora persa (batteria?)","rtc_ok":"presente, ora valida","s":"Sistema","saved":"Salvato","sec":"Sicurezza","seq_hdr":"Zone in sequenza","signal":"Segnale","silence":"Tacita allarme","slot":"Slot","st":"Stato","start":"Inizio","sunrise":"Alba","sunset":"Tramonto","time":"Data e ora","tls_crt":"Impronta del certificato (SHA-256)","tls_note":"Il certificato è creato dal dispositivo, quindi la prima volta i browser mostrano un avviso. Prima di accettarlo controlla che l’impronta mostrata dal browser sia uguale a questa.","tls_spki":"Impronta della chiave (SHA-256)","today":"oggi","turn_off_slot":"Spegni lo slot {slot}","tz":"Fuso orario","un_i":"Imperiali","un_m":"Metriche","uni":"In sequenza rapida","units":"Unità di misura","up":"Sposta su","uptime":"Acceso da","vp":"Alimentazione valvole","vp_off":"Spenta","vp_on":"Accesa","w_dir":"Direzione","w_gust":"Raffica","w_spd":"Velocità","w_thr_g":"Soglia raffica","w_thr_u":"Soglia media (10 min)","wd_e":"Levante","wd_n":"Tramontana","wd_ne":"Grecale","wd_nw":"Maestrale","wd_s":"Ostro","wd_se":"Scirocco","wd_sw":"Libeccio","wd_w":"Ponente","wfb_chip":"Wi-Fi di riserva","wifi":"Wi-Fi","wind_h":"Vento","wind_ign":"Ignora vento","wind_ignd":"Vento ignorato fino alla fine di questo ciclo","wind_nosrc":"Nessuna sorgente meteo: sceglila nella card Meteo","wind_over_nx":"Vento oltre soglia: i prossimi avvii programmati aspettano che cali.","wp":"Pausa vento","wp_res":"Ripresa prevista alle {time} (fra {dur}), dopo 10 min sotto soglia","wp_skip":"Se il vento resta alto, alle {time} la finestra finisce e il resto del ciclo salta","wp_win":"finestra fino alle {time}","wp_zs":"In pausa: {list}","ws_now":"Ora del telefono","ww":"In attesa che il vento cali","ww_zs":"In attesa: {list}","wx":"Meteo","wx_24":"24 h","wx_7":"7 giorni","wx_c":"Coefficienti","wx_c_off":"Adattamento delle durate spento: nessun coefficiente calcolato. Si attiva in Sistema → Meteo.","wx_g":"Grafici","wx_s":"Sensori","wxp_0":"Solo accesso alla stazione","wxp_0h":"Senza login si vede solo la pagina di accesso.","wxp_nosrc":"Nessuna sorgente meteo impostata: la pagina pubblica non è ancora mostrata.","x_all_zones":"Tutte le zone","x_bad_ent":"ID entità come sensor.rain_today","x_close_q":"Chiudere tutte le valvole?","x_closed":"Chiusa","x_d":"g","x_device":"Dispositivo","x_diag":"Diagnostica","x_down":"Sposta giù","x_eco_none":"Tutti i campi dell’ultimo invio sono già in Sensori","x_eco_pair":"Abbinamento","x_end":"termina","x_ev_all":"Mostra tutti","x_ev_end":"{zone}: terminata","x_ev_less":"Mostra meno","x_ev_none":"Nessun evento nelle ultime 48 ore","x_ev_run":"{zone}: avviata, {min} min","x_ev_set1":"Slot {slots} scritto su {count, plural, one {# zona} other {# zone}}","x_ev_setn":"Slot {slots} scritti su {count, plural, one {# zona} other {# zone}}","x_feed_stale":"La stazione meteo non si aggiorna","x_feed_unpaired":"Stazione meteo non abbinata","x_full_day":"Giornata intera","x_fwm":"Aggiornamenti firmware","x_fwsrc":"Origine degli aggiornamenti","x_irrigation":"Irrigazione","x_log":"Eventi","x_man_open":"Apertura manuale","x_no":"No","x_no_dev":"Nessun dispositivo Irry trovato in Home Assistant.","x_no_svc":"Azioni Irry non trovate: aggiorna il firmware del dispositivo, poi ricarica l'integrazione ESPHome","x_open":"Aperta","x_ovl_pos":"{count, plural, one {# possibile sovrapposizione} other {# possibili sovrapposizioni}} (durate programmate)","x_ovl_poss":"Possibile sovrapposizione","x_ovl_sum":"{count, plural, one {# sovrapposizione} other {# sovrapposizioni}}, max {max} zone insieme","x_ovl_today":"{count} con le durate di oggi","x_planned":"Programmato","x_position":"Posizione in uso","x_pressure":"Pressione","x_problems":"Problemi","x_pt":"Coltura","x_rain_daily":"Pioggia giornaliera","x_rain_day":"pioggia {rain} {u}","x_rain_unit":"unità del valore diversa da mm: valore ignorato","x_restart_q":"Riavviare il dispositivo?","x_saving":"Salvataggio…","x_sec_ev":"Ultimo evento di sicurezza","x_sec_for":"{ip} per {d}","x_sec_list":"Bloccati fino a","x_sec_lock":"Blocco accessi","x_sec_until":"{ip} fino alle {t}","x_station":"Stazione","x_sun":"Sole","x_tab_now":"Attuale","x_tail":"Continua dal giorno prima","x_today_est":"≈ {min} min oggi","x_tsrc":"Origine dell'ora","x_tvalid":"Ora valida","x_un_auto":"Automatiche (fuso orario)","x_unav":"Non disponibile","x_wd_collecting":"Raccolta dei dati meteo in corso","x_wd_ene":"Greco-Levante","x_wd_ese":"Levante-Scirocco","x_wd_fallback":"Dati meteo parziali: in uso i valori di ripiego","x_wd_missing":"Dati meteo mancanti","x_wd_nne":"Tramontana-Greco","x_wd_nnw":"Maestrale-Tramontana","x_wd_sse":"Scirocco-Ostro","x_wd_ssw":"Ostro-Libeccio","x_wd_wnw":"Ponente-Maestrale","x_wd_wsw":"Libeccio-Ponente","x_wdata":"Dati meteo","x_why_hist":"tieni premuto per lo storico","x_why_noalarm":"Nessun allarme in corso","x_why_nozone":"Nessuna zona aperta","x_wifi_fb":"Collegato alla rete Wi-Fi di riserva","x_wifi_pri":"Principale","x_wind_over":"Vento oltre soglia","x_wind_res":"Ripresa dopo il vento","x_wsrc":"Sorgente meteo","x_yes":"Sì","x_zf":"Fattore della zona","x_zname":"Nome della zona","x_zone_n":"Zona {n}","x_zoom":"Solo le ore irrigate","z_off":"Nessun programma","zones":"Zone"},"de":{"acc_admin":"Installateur","acc_user":"Benutzer","active":"Aktiv","all":"Alle","allok":"Alles in Ordnung","applied":"Slot {slot} auf {count, plural, one {# Zone} other {# Zonen}} geschrieben","apply":"Auf Slot {slot} anwenden","aux_def":"Aux","aux_m":"Aux-Modus","aux_m_last":"Beim Start: letzter Zustand","aux_m_off":"Beim Start: immer AUS","aux_m_on":"Beim Start: immer EIN","aux_m_sync":"Mit den Zonen synchronisiert","aux_name":"Aux-Name","aux_tof":"Ausschaltverzögerung (s)","aux_ton":"Einschaltverzögerung (s)","buz":"Akustischer Alarm","buz_from":"Ruhe ab","buz_h":"Bei einem aktiven Alarm (z. B. Uhrzeit ungültig) gibt der Summer alle 30 s 3 kurze Töne aus; er piept auch, wenn ein Ventil öffnet oder schließt. Stummschalten oder ein kurzer Druck auf die BOOT-Taste stoppt ihn, bis der Alarm endet. Bei ungültiger Uhrzeit gilt die Ruhezeit nicht.","buz_off":"Aus","buz_on":"Ein","buz_q":"Ruhezeit","buz_to":"Bis","cfg":"Konfiguration","ch_ha_lost":"Home Assistant nicht verbunden","ch_net_lost":"WLAN nicht verbunden","ch_rain_bad":"Regen: {why}","ch_time_bad":"Uhrzeit ungültig","ch_trial":"Netztest läuft","ch_wind_old":"Wind: Daten fehlen oder veraltet, es wird bewässert","close_all":"Alle schließen","day_list":"Tagesliste","days":"Tage","days_u":"Tage","dm_even":"Gerade","dm_every":"Alle N","dm_odd":"Ungerade","dm_week":"Wochentage","dur":"Dauer","dur_zone":"Dauer pro Zone","e_adminpwd":"Falsches Installateur-Passwort","e_alt":"Höhe zwischen {lim_alt_lo} und {lim_alt_hi} m","e_appwd":"Das Access-Point-Passwort muss {lim_appw_lo} bis {lim_appw_hi} Zeichen haben","e_auth":"Sitzung abgelaufen: bitte erneut anmelden","e_aux":"Ungültiger Aux-Befehl","e_aux_ota":"Firmware-Update läuft: Aux kann jetzt nicht geschaltet werden","e_aux_sync":"Aux folgt den Ventilen (Sync-Modus)","e_aux_zone":"Aux nicht verfügbar: R8 ist eine Zone","e_auxdly":"Aux-Verzögerungen: Ein {lim_aux_on_lo} bis {lim_aux_on_hi} s, Aus {lim_aux_off_lo} bis {lim_aux_off_hi} s","e_auxlabel":"Aux-Name zu lang: höchstens {lim_lbl} Byte (Umlaute und Emoji belegen mehr als eines)","e_auxmode":"Ungültiger Aux-Modus","e_bad_request":"Ungültige Anfrage","e_badlogin":"Benutzer oder Passwort falsch","e_bk_busy":"Ein anderer Vorgang läuft: gleich erneut versuchen","e_bk_crypt":"Verschlüsselung der Sicherung im Gerät fehlgeschlagen: erneut versuchen und bei Wiederholung das Gerät neu starten","e_bk_expired":"Die Sicherung ist nicht mehr verfügbar: neu erstellen","e_bk_factory":"Vor der Ersteinrichtung nicht verfügbar","e_bk_file":"Keine gültige Sicherungsdatei","e_bk_nofile":"Keine Sicherungsdatei bereit: erneut hochladen","e_bk_pending":"Firmware-Update läuft oder wird geprüft: später erneut versuchen","e_bk_prod":"Die Sicherung gehört zu einem anderen Produkt","e_bk_pwd":"Falsches Passwort oder beschädigte Datei: Nichts wurde geändert","e_bk_pwd_len":"Das Passwort muss {min} bis {max} Zeichen haben","e_bk_pwfmt":"Die Sicherung enthält Passwörter in einer Form, die diese Firmware nicht akzeptiert: nichts wurde geändert","e_bk_ram":"Nicht genug freier Speicher: Gerät neu starten und erneut versuchen","e_bk_size":"Datei zu groß: keine Sicherung","e_bk_val":"Ungültiger Wert in der Sicherung ({it}): Nichts wurde geändert","e_bk_valves":"Ventile sind offen: zuerst schließen","e_bk_var":"Die Sicherung stammt von einem anderen Platinenmodell: nichts wurde geändert","e_bk_ver":"Sicherungsformat von dieser Firmware nicht unterstützt","e_buzzer":"Ungültige Einstellung des Alarmtons (bei Ruhezeit müssen Beginn und Ende verschieden sein)","e_clock":"Ungültige Handyzeit","e_clock_valid":"Die Uhrzeit ist bereits gültig (vom Netz synchronisiert)","e_confirm":"Zur Bestätigung FACTORY eingeben","e_csrf":"Anfrage abgelehnt: Seite neu laden","e_cur_req":"Aktuelles Passwort eingeben","e_curpwd":"Aktuelles Passwort falsch","e_days":"Ungültige Tage","e_dns1":"Ungültiger DNS 1","e_dns2":"Ungültiger DNS 2","e_dur":"Ungültige Dauer","e_eco_nocand":"Keine neue Gateway-Adresse zum Annehmen","e_eco_nodump":"Seit dem letzten Neustart nichts von einem Ecowitt-Gateway empfangen","e_ent":"Ungültige Entität (z. B. sensor.regen_24h)","e_etr":"Referenz zwischen {lim_etr_lo} und {lim_etr_hi} mm","e_factory":"Gerät in der Ersteinrichtung: zuerst die Einrichtung abschließen","e_from":"Ungültiger erster Tag für „alle N Tage“","e_fw_busy":"Ein anderer Vorgang läuft: gleich erneut versuchen","e_fw_debug_auto":"Ein Entwickler-Build installiert Updates nicht automatisch: Benachrichtigen oder Aus wählen","e_fw_force":"Diese Version muss in der App bestätigt werden","e_fw_img":"Update abgelehnt: dieses Image ist nicht für dieses Gerät","e_fw_key":"Update abgelehnt: die Signatur passt nicht zum Schlüssel dieses Geräts (Image mit einem anderen Schlüssel signiert, z. B. ein Test-Build, oder nach dem Signieren verändert)","e_fw_mem":"Gerade nicht genug freier Speicher: in einer Minute erneut versuchen","e_fw_min":"Update abgelehnt: Dieses Produkt akzeptiert keine Datei mit einer älteren Version als {min}","e_fw_none":"Kein Update verfügbar: erneut prüfen","e_fw_off":"Internet-Aktualisierung ist aus","e_fw_old":"Update abgelehnt: Die Datei enthält keine lesbare Firmware-Version","e_fw_rejected":"Diese Version wurde verworfen","e_fw_sig":"Update abgelehnt: der Signaturanhang ist fehlerhaft (beschädigte Datei)","e_fw_timeout":"Update nicht rechtzeitig geprüft (Gerät beschäftigt): erneut hochladen","e_fw_unsigned":"Update abgelehnt: nicht signiertes Image. Release-Builds akzeptieren nur vom Hersteller signierte Firmware; eigene Firmware wird über USB installiert.","e_fw_window":"Jetzt nicht: Ventile offen, ein Programm innerhalb von 10 Minuten oder eine Windpause","e_fw_write":"Update beim Schreiben fehlgeschlagen: das Gerät behält die aktuelle Firmware","e_generic":"Fehler: {err}","e_gw":"Ungültiges Gateway","e_gw_subnet":"Gateway nicht im selben Subnetz","e_https_down":"Die sichere Verbindung (HTTPS) ist nicht aktiv: Passwörter können jetzt nicht gesendet werden. In einer Minute erneut versuchen; sonst das Gerät neu starten","e_https_required":"Diese Änderung erfordert die sichere Verbindung: Seite mit https öffnen","e_ip":"Ungültige IP-Adresse","e_ip_gw":"IP und Gateway sind identisch","e_ip_host":"IP in diesem Subnetz nicht verwendbar","e_label":"Zonenname zu lang: höchstens {lim_lbl} Byte (Umlaute und Emoji belegen mehr als eines)","e_label_req":"Namen eingeben","e_lang":"Sprache nicht unterstützt","e_lat":"Breitengrad zwischen {lim_lat_lo} und {lim_lat_hi}","e_limit":"Programm abgelehnt: mehr als 3 Zonen gleichzeitig offen","e_limit_at":"Programm abgelehnt: {count} Zonen gleichzeitig offen (maximal 3) · {when} {from}–{to} · {zones}","e_locked":"Zu viele falsche Passwörter von dieser Adresse: in {t} erneut versuchen.","e_log_io":"Das Protokoll konnte nicht aus dem Gerätespeicher gelesen werden: erneut versuchen; wenn es weiter fehlschlägt, das Gerät neu starten","e_lon":"Längengrad zwischen {lim_lon_lo} und {lim_lon_hi}","e_lost":"Diese Seite hat die Verbindung zum Gerät verloren: Seite neu laden. Fragt der Browser erneut nach dem Zertifikat, akzeptieren; öffnet sich die Seite nicht, prüfen, ob das Gerät eingeschaltet ist","e_manmax":"Max. manuelle Bewässerung: {lim_man_lo} bis {lim_man_hi} Minuten","e_mask":"Ungültige Subnetzmaske","e_mem":"Zu wenig Speicher im Gerät: bitte gleich erneut versuchen","e_met":"Ungültige Wettereinstellungen","e_meth":"Ungültige Bewässerungsmethode","e_mode":"Ungültiger Wiederholungsmodus","e_n":"Ungültiges Intervall „alle N Tage“","e_name":"Gerätename: höchstens {lim_name} Byte (Umlaute und Emoji belegen mehr als eines), keine Steuerzeichen","e_net":"Das Gerät antwortet nicht: Verbindung prüfen und erneut versuchen","e_no_clock":"Alle N Tage braucht ein Startdatum: die Geräteuhr ist nicht gestellt","e_no_day":"Mindestens einen Wochentag wählen","e_no_wfb":"Kein Ersatznetz gespeichert","e_no_zone":"Mindestens eine Zone wählen","e_nodata":"Noch kein vollständiger Datentag: morgen erneut versuchen.","e_not_factory":"Einrichtung bereits abgeschlossen: Seite neu laden","e_notrial":"Nicht bestätigt: Der Netztest ist beendet, siehe sein Ergebnis.","e_nowind":"Keine Windpause aktiv","e_ntf_seq":"Unbekannte Meldung","e_ntf_wait":"Ein Test wurde gerade gesendet: einige Sekunden warten","e_ntp":"Ungültiger NTP-Server","e_off":"Ungültige Liste der auszuschaltenden Zeitfenster","e_on":"Ungültiger Wert für das WLAN-Funkmodul: ein oder aus","e_open_limit":"Bereits 3 Zonen offen: zuerst eine schließen","e_ota_busy":"Jetzt nicht möglich: Update läuft oder neue Firmware wird noch geprüft","e_ota_factory":"Update vor der Ersteinrichtung nicht verfügbar","e_ota_pv":"Firmware-Update läuft oder wird geprüft: Ventile können noch nicht geöffnet werden","e_par_mid":"Bei geraden oder ungeraden Tagen muss die Abfolge vor Mitternacht enden: früher beginnen oder kürzen.","e_pause":"Ungültiger Pausenwert: 0 oder 1","e_pfx":"Ungültiges Präfix (z. B. sensor.gw2000a)","e_plan_busy":"Das Gerät ist beschäftigt: die Änderung wurde nicht gespeichert, gleich erneut versuchen","e_pri_open":"Das Hauptnetz hat kein Passwort: ein offenes Netz kann nicht Ersatz sein","e_prio":"Ungültige Priorität: automatisch wählen, oder manuell mit dem Weg, der zuerst kommt","e_pwd":"Das Passwort muss {lim_pw_lo} bis {lim_pw_hi} Zeichen lang sein","e_pwd2":"Die Passwörter stimmen nicht überein","e_pwd_common":"Dieses Passwort gehört zu den häufigsten: bitte ein anderes wählen","e_pwd_ctx":"Das Passwort darf weder den Produkt- noch den Gerätenamen enthalten","e_r8":"Ungültiger R8-Modus","e_rate":"Zu viele Versuche: kurz warten und erneut versuchen.","e_role":"Nur für den Installateur","e_rtc":"RTC-Uhr nicht erkannt: „Ohne Netz“ nicht verfügbar","e_rtcsim":"Ungültiger RTC-Modus","e_seq":"Ungültige Zonenreihenfolge","e_sl_addr":"Ungültige Antennenadresse: eine IPv4-Adresse oder leer für automatisch","e_sl_key":"Unbekannte Starlink-Einstellung","e_sl_val":"Wert außerhalb des Bereichs für diese Starlink-Einstellung","e_slot":"Ungültiges Programm","e_slot_item":"Ungültiger Programmeintrag","e_solo":"Im Modus „Ohne Netz“ nicht verfügbar","e_srv_busy":"Das Gerät bearbeitet gerade eine andere Anfrage: bitte gleich erneut versuchen","e_ssid":"Netznamen eingeben","e_sta_key":"Das Passwort des genutzten Netzes lässt sich nicht zurücklesen, ein fehlgeschlagener Versuch könnte nicht dorthin zurück: nichts wurde geändert.","e_start":"Ungültige Startzeit","e_step":"Einrichtungsschritt nicht erkannt: Seite neu laden","e_thr":"Ungültige Schwelle ({lim_thr_lo}–{lim_thr_hi})","e_timeout":"Zeitüberschreitung der Anfrage: erneut versuchen","e_tls_none":"Zertifikat noch nicht bereit","e_too_big":"Anfrage zu groß","e_trial":"Netztest läuft","e_tz":"Ungültige Zeitzone","e_units":"Ungültiges Einheitensystem","e_upd_id":"Unbekannte Komponente: Seite neu laden","e_upd_nocfm":"Nichts zu bestätigen: Seite neu laden","e_upd_pol":"Modus in diesem Build nicht verfügbar","e_utf8":"Text mit ungültiger Zeichenkodierung (kein UTF-8): nicht gespeichert","e_wfb_pwd":"Passwort des Reserve-WLANs: {lim_wpw_lo} bis {lim_wpw_hi} Zeichen","e_wfb_same":"Das Reserve-WLAN muss sich vom Hauptnetz unterscheiden","e_wind":"Schwelle außerhalb des Bereichs (0 = aus)","e_window_closed":"Die Zeit für die Einrichtung des Gateways ist abgelaufen: Gateway neu starten oder das Netzwerkkabel 3-mal hintereinander abziehen und wieder einstecken, mit höchstens 20 Sekunden zwischen zwei Schritten, dann erneut versuchen.","e_wpwd":"Das WLAN-Passwort muss {lim_wpw_lo} bis {lim_wpw_hi} Zeichen haben (leer für offene Netze)","e_wxp":"Wählen Sie die Option der Wetterseite","e_wzone":"WLAN-Zone nicht in der Liste des Geräts","e_zone":"Ungültige Zone","empty":"Leerer Slot","es_bgt":"Globetemperatur","es_calc":"berechnet","es_cap":"Kondensator","es_co2":"CO₂","es_co2d":"CO₂, Mittel 24 h","es_co2i":"CO₂ Konsole","es_co2id":"CO₂ Konsole, Mittel 24 h","es_cons":"Konsole","es_depth":"Wasserstand","es_dp":"Taupunkt","es_g_air":"Luftqualität","es_g_bat":"Batterien","es_g_ch":"Zusätzliche Kanäle","es_g_in":"Innen (Gateway)","es_g_oth":"Weitere Sensoren","es_g_out":"Außen","es_g_rain":"Regen","es_g_soil":"Boden und Blätter","es_g_unk":"Weitere Felder","es_g_wind":"Wind","es_in_h":"Vom eigenen Sensor des Gateways im Haus gemessen: nur zur Information, nie für die Wetteranpassung verwendet.","es_leak":"Wasserleck","es_leak_n":"trocken","es_leak_y":"Leck!","es_ltd":"Blitzentfernung","es_ltn":"Blitze erkannt","es_ltt":"Letzter Blitz","es_lux":"Beleuchtungsstärke","es_lw":"Blattnässe","es_no":"nein","es_pm":"Feinstaub","es_pm25":"PM2.5","es_pm25d":"PM2.5, Mittel 24 h","es_pmd":"Feinstaub, Mittel 24 h","es_r1":"Letzte Stunde","es_rd":"Heute","es_re":"Ereignis","es_rm":"Dieser Monat","es_rnow":"Regnet gerade","es_rr":"Regenrate","es_rt":"Gesamt","es_rw":"Diese Woche","es_ry":"Dieses Jahr","es_sec":"Bodenleitfähigkeit","es_sm":"Bodenfeuchte","es_st":"Bodentemperatur","es_tf":"Gefühlte Temperatur","es_uv":"UV-Index","es_vpd":"Dampfdruckdefizit","es_wbgt":"WBGT","es_wc":"Windchill","es_wd10":"Richtung, Mittel 10 min","es_wg":"Böe","es_wgx":"Stärkste Böe heute","es_ws10":"Geschwindigkeit, Mittel 10 min","es_yes":"ja","every_n":"Alle","find":"Gerät finden","find_ok":"LED und Summer 10 s aktiv","from":"Ab","fw":"Firmware","fw_cur":"Installierte Version","fw_err":"Update fehlgeschlagen: {err}","fwm_auto":"Automatisch","fwm_ntf":"Nur benachrichtigen","fwm_off":"Aus","fwn":"Aktualisierung aus dem Internet","fwn_av":"Version {ver} verfügbar","fwn_avm":"Version {ver} verfügbar (nur manuelle Installation)","fwn_check":"Nach Aktualisierungen suchen","fwn_chk":"Prüfung läuft…","fwn_go":"{ver} installieren","fwn_inst":"Installation läuft…","fwn_last":"Letzte Prüfung","fwn_notes":"Versionshinweise","fwn_off":"Internet-Aktualisierung ist aus: keine Prüfung.","fwn_ok":"Aktuell","fwn_rej_rb":"Version {ver} verfügbar, nach einer fehlgeschlagenen Aktualisierung verworfen","fwn_ver":"Firmware-Aktualisierung wird geprüft: etwa eine Minute warten.","g":"Tag","h":"Std.","h_man":"von Hand (Web-App, HA)","h_met":"Wetter","h_none":"Keine Aufzeichnung für diesen Tag.","h_o10":"übersprungen: Zonen voll","h_o11":"geschlossen: Wind","h_o12":"übersprungen: Wind","h_o13":"geschlossen: pausiert","h_o14":"übersprungen: Uhrsprung","h_o2":"von Hand gestoppt","h_o3":"geschlossen: Regen","h_o4":"Alle schließen","h_o5":"manuelles Limit","h_o6":"Firmware-Update","h_o7":"unterbrochen: Neustart oder Stromausfall","h_o8":"übersprungen: Regen","h_o9":"übersprungen: pausiert","h_part":"Unvollständiger Verlauf: Der Tag war voll, die ersten Einträge wurden überschrieben.","h_real":"tatsächlich bewässert","h_res":"fortgesetzt","h_web":"Web-App","in_prog":"läuft","ip":"IP-Adresse","lk_bans":"Gesperrte Adressen","lk_e_cert_regen":"Zertifikat neu erzeugt","lk_e_fail":"Falsches Passwort","lk_e_lock":"Gesperrt","lk_e_logout":"Abmeldung","lk_e_ok":"Anmeldung","lk_e_pwd_change":"Passwort geändert","lk_e_refused":"Während der Sperre abgewiesen","lk_e_unlock":"Entsperrt","lk_fails":"Falsche Passwörter seit dem Start","lk_nob":"Keine gesperrte Adresse","lk_noev":"Noch keine Ereignisse","lk_t":"Anmeldeversuche","loading":"Wird geladen…","m_alt":"Höhe","m_batt":"Batterie Sensorarray","m_batt_low":"schwach","m_batt_ok":"ok","m_cal":"Kalibrieren","m_data":"Daten","m_days":"{count} Tage","m_eco":"Ecowitt","m_eco_none":"Nicht gekoppelt","m_eco_rx":"Letzter Upload","m_et0y":"ET0 gestern","m_etr":"Referenz-ET0 (100 %)","m_etr_h":"Tägliche Verdunstung, bei der die programmierten Laufzeiten stimmen: {ref} ist ein typischer Sommertag. Kalibrieren setzt sie aus den letzten Tagen, damit die heutigen Laufzeiten wie programmiert bleiben.","m_f":"Faktor des Referenzrasens","m_fao":"Vollständig","m_ha":"Home Assistant","m_harg":"Einfach","m_hist":"Letzte Tage","m_lat":"Breitengrad","m_lon":"Längengrad","m_meth":"Anpassung der Laufzeiten","m_none":"Keine","m_o_d":"Standard","m_o_h":"Home Assistant","m_o_m":"manuell","m_o_p":"Luftdruck der Station","m_o_t":"Zeitzone","m_off":"Aus","m_pa":"Absoluter Luftdruck","m_pfx":"Präfix der Wetterstation (Home Assistant)","m_pr":"Relativer Luftdruck","m_psl":"Luftdruck auf Meereshöhe","m_pt_beds":"Beete, Blumen, Sträucher, Hecken","m_pt_cool":"Rasen (kühle Klimate)","m_pt_dry":"Mediterran, wenig Wasser","m_pt_none":"Nicht anpassen","m_pt_tree":"Bäume, Obstgarten","m_pt_veg":"Gemüsegarten","m_pt_warm":"Rasen (warme Klimate)","m_q_fb":"geschätzt: {list}","m_q_missing":"zu wenig Daten: Laufzeiten unverändert","m_r24":"Regen letzte 24 h","m_rain_eco":"Die Regenpause verwendet das Ecowitt-Gateway (Karte Wetter).","m_res":"Heute","m_rh":"Luftfeuchte","m_rs":"Sonnenstrahlung","m_sh":"Vor Regen geschützt","m_t":"Temperatur","m_u":"Wind","m_wx":"Vor Wind geschützt","min":"Min.","mixed":"Pro Zone geändert","mmax":"Max. manuelle Bewässerung","moon":"Mond","moon_0":"Neumond","moon_1":"Zunehmende Sichel","moon_2":"Erstes Viertel","moon_3":"Zunehmender Mond","moon_4":"Vollmond","moon_5":"Abnehmender Mond","moon_6":"Letztes Viertel","moon_7":"Abnehmende Sichel","moon_il":"Mondbeleuchtung","msg_bk_giveup":"Die Wiederherstellung konnte nicht abgeschlossen werden: Einstellungen prüfen.","msg_bk_made":"Sicherung erstellt.","msg_bk_omit":"Sicherung ohne {it} erstellt: das Passwort konnte nicht gelesen werden. Eine Wiederherstellung behält das des Geräts.","msg_bk_part":"Wiederherstellung unterbrochen: nur ein Teil der Einstellungen wurde geschrieben. Bitte wiederholen.","msg_bk_refused":"Wiederherstellung abgelehnt, nichts wurde geändert: {it}.","msg_bk_restored":"Sicherung wiederhergestellt.","msg_bk_skip":"Wiederherstellung: {n, plural, one {# Wert} other {# Werte}} nicht wiederhergestellt ({sec}).","msg_eco_batt":"Ein Sensor der Wetterstation meldet eine schwache Batterie.","msg_eco_batt_ok":"Batterien der Wetterstation nach {min} min wieder in Ordnung.","msg_eco_ip":"Adresse des Wetter-Gateways {ip}: {why}.","msg_fw_available":"Firmware-Version {v} ist verfügbar.","msg_fw_check_error":"Der Update-Kanal konnte nicht gelesen werden: {err}.","msg_fw_check_refused":"Firmware-Prüfung von Home Assistant abgelehnt. {why}","msg_fw_error":"Firmware-Update fehlgeschlagen: {err}.","msg_fw_install_refused":"Firmware-Installation abgelehnt. {why}","msg_fw_installed":"Firmware-Version {v} installiert.","msg_fw_mode_refused":"Firmware-Update-Modus von Home Assistant abgelehnt. {why}","msg_fw_refused":"Firmware-Upload von {ip} abgelehnt. {e}","msg_fw_rejected":"Firmware-Version {v} verworfen: {why}.","msg_fw_rollback":"Firmware-Version {v} ist nicht gestartet: das Gerät ist zur vorherigen Version zurückgekehrt.","msg_fw_unpublished":"Auf dem Update-Kanal ist für dieses Gerät noch nichts veröffentlicht.","msg_fw_unsigned":"Nicht signierte Firmware von {ip} akzeptiert (Entwicklermodus).","msg_ha_buzzer_refused":"Alarmton-Einstellung von Home Assistant abgelehnt. {why}","msg_ha_calib_refused":"Kalibrierung von Home Assistant abgelehnt. {why}","msg_ha_etr_refused":"Referenz-ET0 von Home Assistant abgelehnt. {why}","msg_ha_lost":"Home Assistant ist getrennt.","msg_ha_lost_ok":"Home Assistant nach {min} min wieder verbunden.","msg_http_busy":"Port {port}: {n} Anfragen mit „Gerät beschäftigt“ beantwortet, während der andere Port eine lange Anfrage bearbeitete (etwa das Hochladen eines Updates).","msg_irr_aux_refused":"Aux-Befehl abgelehnt. {why}","msg_irr_close_all":"Zone {z} nach {min} min durch „Alle schließen“ geschlossen.","msg_irr_daily":"Gestern: {runs, plural, one {# Bewässerung} other {# Bewässerungen}}, {min} min, {skips} übersprungen.","msg_irr_interrupted":"Zone {z} nach {min} min unterbrochen: das Gerät wurde bei offener Zone neu gestartet.","msg_irr_limit_closed":"Zone {z} nach {min} min geschlossen: Grenze der manuellen Öffnung erreicht.","msg_irr_manual_full":"Zone {z} nicht geöffnet: zu viele Zonen bereits offen.","msg_irr_never_runs":"Zone {z}, Programm {s} ist aktiviert, kann aber nie starten. {why}","msg_irr_never_runs_ok":"Alle aktivierten Programme können wieder starten (nach {min} min).","msg_irr_ota_closed":"Zone {z} nach {min} min geschlossen: Firmware-Update.","msg_irr_overlap":"Die Programme öffnen mehr Zonen gleichzeitig als erlaubt: einige Starts warten oder werden übersprungen.","msg_irr_overlap_ok":"Die Programme öffnen nicht mehr zu viele Zonen gleichzeitig (nach {min} min).","msg_irr_pause_closed":"Zone {z} nach {min} min geschlossen: Programme pausiert.","msg_irr_rain_closed":"Zone {z} nach {min} min geschlossen: Regen über der Schwelle.","msg_irr_rapid_ok":"Schnelleinrichtung auf Programm {s} angewendet: {n, plural, one {# Zone} other {# Zonen}}.","msg_irr_rapid_refused":"Schnelleinrichtung von Programm {s} abgelehnt. {why}","msg_irr_set_slot":"Zone {z}, Programm {s} eingestellt.","msg_irr_set_slot_refused":"Zone {z}, Programm {s} abgelehnt. {why}","msg_irr_skip_full":"Zone {z}, Programm {s} übersprungen: zu viele Zonen bereits offen.","msg_irr_skip_jump":"Zone {z}, Programm {s} übersprungen: die Uhr hat die Startzeit übersprungen.","msg_irr_skip_pause":"Zone {z}, Programm {s} übersprungen: Programme pausiert.","msg_irr_skip_rain":"Zone {z}, Programm {s} übersprungen: Regen über der Schwelle.","msg_irr_skip_wind":"Zone {z}, Programm {s} übersprungen: Wind über der Schwelle.","msg_irr_slot_refused":"Zone {z}, Programm {s}: Änderung von „{f}“ abgelehnt. {why}","msg_irr_wait_line":"Zone {z}, Programm {s} wartet: startet, wenn eine andere Zone schließt.","msg_irr_wind_closed":"Zone {z} nach {min} min geschlossen: Wind über der Schwelle.","msg_irr_wind_ignore_refused":"Wind ignorieren von Home Assistant abgelehnt. {why}","msg_irr_zone_done":"Zone {z} nach {min} min beendet.","msg_irr_zone_open":"Zone {z} geöffnet ({src}).","msg_irr_zone_refused":"Zone {z} nicht geöffnet. {why}","msg_irr_zone_stop":"Zone {z} nach {min} min von Hand geschlossen.","msg_log_cleared":"Protokoll vom Installateur geleert: die früheren Meldungen wurden gelöscht.","msg_log_dropped":"{n} Meldungen konnten nicht im Protokoll gespeichert werden: der Verlauf hat hier eine Lücke.","msg_log_fmt":"Ein Protokoll in einem älteren Format (Version {v}) wurde gefunden und beiseitegelegt: die früheren Meldungen werden nicht angezeigt.","msg_log_no_part":"Dieses Gerät hat in seinem Speicher keinen Platz für das Protokoll: Meldungen gehen bei jedem Neustart verloren. Firmware per Kabel neu installieren, um das zu beheben.","msg_met_method_invalid":"Von Home Assistant geschriebene Bewässerungsmethode abgelehnt: ungültig.","msg_met_over":"Schwelle überschritten: {what}.","msg_met_prefix_invalid":"Von Home Assistant geschriebenes Wetter-Präfix abgelehnt. {why}","msg_met_rain_bad":"Der Regenwert ist nicht verwendbar: das Überspringen bei Regen wird ignoriert.","msg_met_rain_bad_ok":"Regenwert nach {min} min wieder verwendbar.","msg_met_rain_invalid":"Von Home Assistant geschriebene Regen-Entität abgelehnt. {why}","msg_met_rain_old":"Regendaten fehlen oder sind zu alt: das Überspringen bei Regen wird ignoriert.","msg_met_rain_old_ok":"Regendaten nach {min} min wieder da.","msg_met_rain_unit":"Die Regenquelle hat eine nicht akzeptierte Einheit: der Wert wird ignoriert.","msg_met_rain_unit_ok":"Regeneinheit nach {min} min wieder akzeptiert.","msg_met_wind_old":"Winddaten fehlen oder sind zu alt: die Windpause wird ignoriert.","msg_met_wind_old_ok":"Winddaten nach {min} min wieder da.","msg_met_wxp_changed":"Zugriff auf die Wetterseite geändert ({how}): {v}.","msg_net_addr_ko":"{if}: verbunden, aber ohne Adresse: {why}.","msg_net_addr_ko_ok":"{if}: Adresse nach {min} min erhalten.","msg_net_addr_lease":"Der Router hat dem Gerät eine neue Adresse gegeben: {old} → {new}. Auf {old} geöffnete Seiten müssen zu {new} oder zum Gerätenamen wechseln.","msg_net_ap_off":"Wiederherstellungs-Hotspot geschlossen: {why}.","msg_net_ap_on":"Wiederherstellungs-Hotspot eingeschaltet: das Gerät ist über sein eigenes WLAN erreichbar.","msg_net_ap_on_ok":"Wiederherstellungs-Hotspot nach {min} min ausgeschaltet.","msg_net_ap_why":"Wiederherstellungs-Hotspot geöffnet: {why}.","msg_net_back":"Wieder über {to}.","msg_net_back_ko":"Rückkehr vom Ersatznetz abgelehnt: {why}. Das Gerät bleibt im Ersatznetz.","msg_net_back_ok":"Vom Ersatznetz zurück im Haupt-WLAN.","msg_net_eth_lost":"Kabel: keine Verbindung. Das Netzwerkkabel und den Anschluss am Switch oder Router prüfen.","msg_net_eth_lost_ok":"Kabel: Verbindung nach {min} min wieder da.","msg_net_failover":"Das Internet läuft jetzt über {to} statt über {from}.","msg_net_fallback":"Haupt-WLAN nicht erreichbar: das Gerät nutzt jetzt das Ersatz-WLAN. Den Access Point des Hauptnetzes prüfen.","msg_net_fallback_ok":"Nach {min} min im Ersatz-WLAN wieder im Haupt-WLAN.","msg_net_inet_lost":"Internet über {via} nicht erreichbar: {why}.","msg_net_inet_lost_ok":"Internet über {via} nach {min} min wieder erreichbar.","msg_net_link":"{if}: Verbindung {up}.","msg_net_lost":"Keine Netzwerkverbindung: keine Schnittstelle des Geräts ist verbunden. Prüfen, ob der Router eingeschaltet ist und ob das Kabel oder das WLAN-Signal das Gerät erreicht.","msg_net_lost_ok":"Netzwerkverbindung nach {min} min wieder da.","msg_net_profile_ko":"Die Einstellungen für {con} wurden nicht gespeichert: {why}. Die vorherigen bleiben in Gebrauch.","msg_net_swap":"Haupt- und Ersatz-WLAN getauscht.","msg_net_swap_fix":"Ein durch einen Neustart unterbrochener WLAN-Tausch wurde beim Start abgeschlossen.","msg_net_swap_save_ko":"Der Tausch konnte nicht gespeichert werden: nichts geändert.","msg_net_swap_untried":"Haupt- und Ersatz-WLAN ohne Test getauscht: {why}.","msg_net_trial_cancel":"Netzwerkänderung abgebrochen: die vorherigen Einstellungen gelten wieder.","msg_net_trial_inet":"Die neuen Netzwerkeinstellungen verbinden mit dem lokalen Netz, aber das Internet ist darüber nicht erreichbar. Gateway- und DNS-Adressen prüfen.","msg_net_trial_ko":"Die neuen Netzwerkeinstellungen haben keine Verbindung hergestellt: {why}. Die vorherigen gelten wieder.","msg_net_trial_ok":"Neue Netzwerkeinstellungen bestätigt und in Gebrauch.","msg_net_trial_to":"Die neuen Netzwerkeinstellungen wurden nicht rechtzeitig bestätigt: die vorherigen gelten wieder. Um die neuen zu behalten, die Seite unter der neuen Adresse öffnen und vor Ablauf der Zeit bestätigen.","msg_net_try":"{if}: Verbindung mit {slot} wird aufgebaut.","msg_net_try_ko":"{if}: keine Verbindung mit {slot}: {why} (Code {rc}).","msg_net_try_rep":"{if}: nach {n} Versuchen weiterhin keine Verbindung mit {slot}: {why}.","msg_net_up":"{if}: verbunden mit {slot}, Adresse {how}.","msg_net_wfb_del":"Ersatz-WLAN entfernt: das Gerät nutzt jetzt nur noch das Hauptnetz.","msg_net_wfb_set":"Ersatz-WLAN gespeichert: das Gerät nutzt es, wenn das Hauptnetz nicht erreichbar ist.","msg_ntf_test":"Testmeldung.","msg_sec_cert":"Das HTTPS-Zertifikat wurde neu erzeugt.","msg_sec_key_new":"Der HTTPS-Schlüssel hat sich geändert: Browser zeigen die Warnung erneut. Neuer Fingerabdruck: {fp}","msg_sec_lock":"Adresse {ip} nach falschen Passwörtern für {s} s gesperrt.","msg_sec_login_ko":"Falsches Passwort von {ip}.","msg_sec_login_ok":"Anmeldung als {role} von {ip}.","msg_sec_login_unk":"Anmeldung von {ip} abgelehnt: Konto nicht vorhanden.","msg_sec_logout":"Abgemeldet ({role}).","msg_sec_pwd":"Das Installateur-Passwort wurde geändert.","msg_sec_pwd_rec":"Das Installateur-Passwort wurde über das Wiederherstellungsfenster ersetzt, von {ip}.","msg_sec_rec_end":"Wiederherstellungsfenster ungenutzt geschlossen.","msg_sec_rec_open":"Wiederherstellungsfenster geöffnet ({how}): Bis es sich schließt, kann aus dem lokalen Netz ein neues Installateur-Passwort gesetzt werden.","msg_sec_refused":"{n, plural, one {# Anfrage} other {# Anfragen}} von {ip} während der Sperre abgelehnt.","msg_sec_save_ko":"Die gesperrten Adressen konnten nicht gespeichert werden: Ein Neustart vergisst die letzten Sperren.","msg_sec_show":"Ein gespeichertes Geheimnis wurde angezeigt ({what}), Anfrage von {ip}.","msg_sec_unlock":"Sperre beendet: {ip}.","msg_sec_upwd":"Das Benutzer-Passwort wurde geändert von: {role}.","msg_setup_wzone":"WLAN-Regeln von {z} übernommen: das Funkmodul bestätigt sie.","msg_setup_wzone_ko":"WLAN-Regeln von {z} nicht übernommen: das Funkmodul bleibt bei denen von {r}.","msg_sl_addr":"Adresse der Starlink-Antenne: {how}.","msg_sl_al_dish_water":"Starlink-Antenne: Wasser in der Antenne erkannt.","msg_sl_al_dish_water_ok":"Starlink-Antenne: Wasser in der Antenne erkannt, nach {min} min vorbei.","msg_sl_al_install_pending":"Starlink-Antenne: Update wartet auf Installation.","msg_sl_al_install_pending_ok":"Starlink-Antenne: Update wartet auf Installation, nach {min} min vorbei.","msg_sl_al_is_heating":"Starlink-Antenne: heizt (Schneeschmelze).","msg_sl_al_is_heating_ok":"Starlink-Antenne: heizt (Schneeschmelze), nach {min} min vorbei.","msg_sl_al_low_motor_current":"Starlink-Antenne: niedriger Motorstrom.","msg_sl_al_low_motor_current_ok":"Starlink-Antenne: niedriger Motorstrom, nach {min} min vorbei.","msg_sl_al_lower_signal":"Starlink-Antenne: Signal schwächer als erwartet.","msg_sl_al_lower_signal_ok":"Starlink-Antenne: Signal schwächer als erwartet, nach {min} min vorbei.","msg_sl_al_mast_not_vertical":"Starlink-Antenne: Mast nicht senkrecht.","msg_sl_al_mast_not_vertical_ok":"Starlink-Antenne: Mast nicht senkrecht, nach {min} min vorbei.","msg_sl_al_motors_stuck":"Starlink-Antenne: Motoren blockiert.","msg_sl_al_motors_stuck_ok":"Starlink-Antenne: Motoren blockiert, nach {min} min vorbei.","msg_sl_al_no_eth_link":"Starlink-Antenne: keine Ethernet-Verbindung.","msg_sl_al_no_eth_link_ok":"Starlink-Antenne: keine Ethernet-Verbindung, nach {min} min vorbei.","msg_sl_al_obs_map_reset":"Starlink-Antenne: Hinderniskarte zurückgesetzt.","msg_sl_al_obs_map_reset_ok":"Starlink-Antenne: Hinderniskarte zurückgesetzt, nach {min} min vorbei.","msg_sl_al_obstructed":"Starlink-Antenne: Himmelssicht verdeckt.","msg_sl_al_obstructed_ok":"Starlink-Antenne: Himmelssicht verdeckt, nach {min} min vorbei.","msg_sl_al_power_save_idle":"Starlink-Antenne: im Ruhezustand (Energiesparen).","msg_sl_al_power_save_idle_ok":"Starlink-Antenne: im Ruhezustand (Energiesparen), nach {min} min vorbei.","msg_sl_al_psu_throttle":"Starlink-Antenne: Netzteil wegen Hitze gedrosselt.","msg_sl_al_psu_throttle_ok":"Starlink-Antenne: Netzteil wegen Hitze gedrosselt, nach {min} min vorbei.","msg_sl_al_router_water":"Starlink-Antenne: Wasser im Starlink-Router erkannt.","msg_sl_al_router_water_ok":"Starlink-Antenne: Wasser im Starlink-Router erkannt, nach {min} min vorbei.","msg_sl_al_slow_eth":"Starlink-Antenne: langsame Ethernet-Verbindung.","msg_sl_al_slow_eth_100":"Starlink-Antenne: Ethernet-Verbindung mit 100 Mb/s.","msg_sl_al_slow_eth_100_ok":"Starlink-Antenne: Ethernet-Verbindung mit 100 Mb/s, nach {min} min vorbei.","msg_sl_al_slow_eth_ok":"Starlink-Antenne: langsame Ethernet-Verbindung, nach {min} min vorbei.","msg_sl_al_telem_stale":"Starlink-Antenne: Antennentelemetrie veraltet.","msg_sl_al_telem_stale_ok":"Starlink-Antenne: Antennentelemetrie veraltet, nach {min} min vorbei.","msg_sl_al_thermal_shutdown":"Starlink-Antenne: wegen Überhitzung abgeschaltet.","msg_sl_al_thermal_shutdown_ok":"Starlink-Antenne: wegen Überhitzung abgeschaltet, nach {min} min vorbei.","msg_sl_al_thermal_throttle":"Starlink-Antenne: wegen Hitze gedrosselt.","msg_sl_al_thermal_throttle_ok":"Starlink-Antenne: wegen Hitze gedrosselt, nach {min} min vorbei.","msg_sl_al_unexpected_location":"Starlink-Antenne: unerwarteter Standort.","msg_sl_al_unexpected_location_ok":"Starlink-Antenne: unerwarteter Standort, nach {min} min vorbei.","msg_sl_al_upsu_port_slow":"Starlink-Antenne: langsamer Router-Anschluss am Netzteil.","msg_sl_al_upsu_port_slow_ok":"Starlink-Antenne: langsamer Router-Anschluss am Netzteil, nach {min} min vorbei.","msg_sl_cfg_ko":"Starlink-Einstellung {k} nicht geändert ({e}).","msg_sl_cfg_ok":"Starlink-Einstellung {k} geändert: {v}.","msg_sl_dis_account_disabled":"Starlink-Dienst deaktiviert: Starlink-Konto deaktiviert.","msg_sl_dis_account_disabled_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_aviation":"Starlink-Dienst deaktiviert: Luftfahrtbeschränkungen aktiv.","msg_sl_dis_aviation_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_blocked_area":"Starlink-Dienst deaktiviert: Gebiet nicht versorgt.","msg_sl_dis_blocked_area_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_blocked_country":"Starlink-Dienst deaktiviert: Land nicht versorgt.","msg_sl_dis_blocked_country_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_cell_disabled":"Starlink-Dienst deaktiviert: Versorgungszelle deaktiviert.","msg_sl_dis_cell_disabled_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_in_ocean":"Starlink-Dienst deaktiviert: auf See ohne Seetarif.","msg_sl_dis_in_ocean_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_moving_too_fast":"Starlink-Dienst deaktiviert: zu schnell für den Tarif unterwegs.","msg_sl_dis_moving_too_fast_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_no_active_account":"Starlink-Dienst deaktiviert: kein aktives Starlink-Konto.","msg_sl_dis_no_active_account_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_other":"Starlink-Dienst deaktiviert: {c}.","msg_sl_dis_other_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_outside_home":"Starlink-Dienst deaktiviert: außerhalb der Heimatregion des Tarifs.","msg_sl_dis_outside_home_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_overage_sandbox":"Starlink-Dienst deaktiviert: Datenvolumen aufgebraucht.","msg_sl_dis_overage_sandbox_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_roam_restricted":"Starlink-Dienst deaktiviert: Roaming im Tarif nicht erlaubt.","msg_sl_dis_roam_restricted_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_too_far":"Starlink-Dienst deaktiviert: zu weit von der Dienstadresse.","msg_sl_dis_too_far_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_unknown_location":"Starlink-Dienst deaktiviert: Position der Antenne unbekannt.","msg_sl_dis_unknown_location_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_dis_unsupported_version":"Starlink-Dienst deaktiviert: Antennen-Firmware nicht mehr unterstützt.","msg_sl_dis_unsupported_version_ok":"Starlink-Dienst nach {min} min wieder aktiv.","msg_sl_enum_unknown":"Starlink-Feld {f}: unbekannter Wert {n}.","msg_sl_field":"Starlink-Feld {f} fehlt in dieser Antennen-Firmware: nicht angezeigt.","msg_sl_found":"Starlink-Antenne gefunden ({how}, über {via}).","msg_sl_fw":"Firmware der Starlink-Antenne {v}.","msg_sl_lost":"Die Starlink-Antenne antwortet nicht.","msg_sl_lost_ok":"Die Starlink-Antenne antwortet wieder nach {min} min.","msg_sl_ob_na":"Diese Antennen-Firmware sendet keine Himmelskarte.","msg_sl_ob_nd":"Die Antenne hat den Himmel noch nicht kartiert.","msg_sl_ob_now":"Die Antenne ist gerade verdeckt.","msg_sl_ob_ns":"Die Antenne sendet die Himmelskarte, aber keine Hinderniswerte.","msg_sl_ob_obs":"Hindernisse unterbrechen die Sicht der Antenne zum Himmel.","msg_sl_ob_ok":"Die Antenne sieht keine Hindernisse.","msg_sl_out_actuator":"Starlink-Verbindung unterbrochen: Motoren in Bewegung.","msg_sl_out_actuator_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_out_booting":"Starlink-Verbindung unterbrochen: Start.","msg_sl_out_booting_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_out_cable_test":"Starlink-Verbindung unterbrochen: Kabeltest.","msg_sl_out_cable_test_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_out_inhibit_rf":"Starlink-Verbindung unterbrochen: Funk gesperrt.","msg_sl_out_inhibit_rf_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_out_no_downlink":"Starlink-Verbindung unterbrochen: kein Downlink.","msg_sl_out_no_downlink_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_out_no_pings":"Starlink-Verbindung unterbrochen: keine Netzantworten.","msg_sl_out_no_pings_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_out_no_sats":"Starlink-Verbindung unterbrochen: keine Satelliten.","msg_sl_out_no_sats_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_out_no_schedule":"Starlink-Verbindung unterbrochen: kein Satellitenplan.","msg_sl_out_no_schedule_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_out_obstructed":"Starlink-Verbindung unterbrochen: Hindernis.","msg_sl_out_obstructed_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_out_other":"Starlink-Verbindung unterbrochen: {c}.","msg_sl_out_other_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_out_sky_search":"Starlink-Verbindung unterbrochen: Himmelssuche.","msg_sl_out_sky_search_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_out_sleeping":"Starlink-Verbindung unterbrochen: Ruhezustand (Energiesparen).","msg_sl_out_sleeping_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_out_stowed":"Starlink-Verbindung unterbrochen: eingefahren.","msg_sl_out_stowed_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_out_thermal_shutdown":"Starlink-Verbindung unterbrochen: Überhitzung.","msg_sl_out_thermal_shutdown_ok":"Starlink-Verbindung nach {min} min zurück.","msg_sl_overage":"Starlink-Geschwindigkeit begrenzt: Daten über dem Tarif.","msg_sl_overage_ok":"Starlink-Geschwindigkeitsbegrenzung nach {min} min aufgehoben.","msg_sl_proto_ko":"Die Felder der Starlink-Antenne sind nicht lesbar ({e}).","msg_sl_proto_ko_ok":"Die Felder der Starlink-Antenne sind nach {min} min wieder lesbar.","msg_sl_proto_res":"Felder der Starlink-Antenne gelesen (API {v}).","msg_sl_pt_ccw":"Antenne um {d}° gegen den Uhrzeigersinn drehen.","msg_sl_pt_conv":"Die Antenne verfeinert ihre Ausrichtung noch (Unsicherheit {unc}°).","msg_sl_pt_cw":"Antenne um {d}° im Uhrzeigersinn drehen.","msg_sl_pt_down":"Ausrichtung der Antenne um {d}° absenken.","msg_sl_pt_flat":"Die Antenne ist ausgerichtet, aber zu flach.","msg_sl_pt_flat2":"Die Antenne ist ausgerichtet, aber kritisch flach.","msg_sl_pt_move":"Die Antenne bewegt sich mit ihren Motoren.","msg_sl_pt_na":"Diese Antennen-Firmware sendet keine Ausrichtungsdaten.","msg_sl_pt_nv":"Die Antenne kennt ihre Ausrichtung noch nicht ({est}).","msg_sl_pt_off":"Die Antenne ist nicht ausgerichtet.","msg_sl_pt_ok":"Die Antenne ist ausgerichtet.","msg_sl_pt_up":"Ausrichtung der Antenne um {d}° anheben.","msg_sl_raw_trunc":"Rohdaten bei {kib} KiB abgeschnitten: die Antenne hat mehr gesendet, als das Gateway anzeigt.","msg_sl_reboot_soon":"Die Starlink-Antenne startet in {in} min für ein Update neu: die Verbindung fällt einige Minuten aus.","msg_sl_reboot_soon_ok":"Der geplante Neustart der Starlink-Antenne ist vorbei ({min} min).","msg_sl_selftest":"Selbsttest der Starlink-Antenne fehlgeschlagen ({c}).","msg_sl_selftest_ok":"Selbsttest der Starlink-Antenne nach {min} min wieder bestanden.","msg_sl_sleep_soon":"Die Starlink-Antenne geht in {in} min in den Ruhezustand (Energiesparen): das Gateway verliert diese Verbindung.","msg_sl_sleep_soon_ok":"Das Ruhefenster der Starlink-Antenne hat begonnen oder wurde aufgehoben ({min} min).","msg_sl_stowed":"Die Starlink-Antenne ist eingefahren: keine Verbindung.","msg_sl_stowed_ok":"Die Starlink-Antenne ist nach {min} min wieder ausgefahren.","msg_sl_upd_disabled":"Update der Starlink-Antenne: Updates deaktiviert.","msg_sl_upd_faulted":"Update der Starlink-Antenne: Update fehlgeschlagen.","msg_sl_upd_fetching":"Update der Starlink-Antenne: wird geladen.","msg_sl_upd_idle":"Update der Starlink-Antenne: bereit.","msg_sl_upd_other":"Update der Starlink-Antenne: {c}.","msg_sl_upd_post_check":"Update der Starlink-Antenne: Prüfung nach der Installation.","msg_sl_upd_pre_check":"Update der Starlink-Antenne: Prüfung vor der Installation.","msg_sl_upd_reboot_required":"Update der Starlink-Antenne: Neustart erforderlich.","msg_sl_upd_writing":"Update der Starlink-Antenne: wird installiert.","msg_sys_board_fault":"Die Platine hat beim Start nicht vollständig geantwortet: einige ihrer Funktionen arbeiten möglicherweise nicht.","msg_sys_boot":"Gerät gestartet: {why} ({rr}).","msg_sys_boot_fault":"Das Gerät wurde nach einem Fehler neu gestartet: {rr}.","msg_sys_clock_bad":"Datum und Uhrzeit sind nicht gültig.","msg_sys_clock_bad_ok":"Datum und Uhrzeit nach {min} min wieder gültig.","msg_sys_devmode":"{on, plural, =0 {Entwicklermodus ausgeschaltet} other {Entwicklermodus eingeschaltet}} von {ip}.","msg_sys_https_ko":"Die sichere Verbindung (HTTPS) konnte nicht starten: dem Gerät fehlt Speicher. Die Seite funktioniert weiter über http; das Gerät versucht es selbst weiter. Ein Neustart unter System kann sie früher wiederherstellen.","msg_sys_https_ko_ok":"Die sichere Verbindung (HTTPS) ist wieder aktiv (nach {min} min).","msg_sys_pwd_rec_ko":"Das Installateur-Passwort wurde NICHT ersetzt: Das Gerät konnte die Wiederherstellung nicht speichern. Das alte Passwort gilt weiter; öffnen Sie das Wiederherstellungsfenster erneut.","msg_sys_reset_ko":"Beim letzten Zurücksetzen konnten nicht alle gespeicherten Einstellungen gelöscht werden. Wiederholen Sie das Zurücksetzen, bevor Sie das Gerät übergeben.","msg_sys_save_ko":"Eine Einstellung konnte nicht in den Gerätespeicher geschrieben werden: Die seitdem vorgenommenen Änderungen gehen beim nächsten Neustart verloren. Laden Sie ein Backup herunter und wenden Sie sich an den Support, falls es erneut auftritt.","msg_sys_text_refused":"Von Home Assistant geschriebener Text abgelehnt und wiederhergestellt. {why}","msg_sys_wiped":"Die gespeicherten Einstellungen wurden vor diesem Start gelöscht: {how, plural, =1 {Netzwerk und Passwort mit der Taste zurückgesetzt} =2 {Werksreset mit der Taste} =3 {Werksreset über die Seite} =5 {außerhalb der Bedienelemente des Geräts gelöscht (ein Flash-Werkzeug oder das System nach einem Speicherfehler)} other {sie gehörten zu einem anderen Produkt}}. Wenn das niemand veranlasst hat, prüfen Sie, wer Zugang zum Gerät hat, und richten Sie es neu ein.","msg_upd_run_left":"{by} hat {k} ausgelassen: die letzte Prüfung ist fehlgeschlagen.","msg_uplink_en":"{if} {on}.","msg_uplink_nolease":"WLAN geht vor, hat aber keine Adresse von seinem Router: der Verkehr geht über das Kabel.","msg_uplink_nolease_ok":"Die WLAN hat wieder ihre Adresse: der Verkehr geht darüber (nach {min} min).","msg_uplink_path":"Der Datenverkehr geht nicht wie von der Priorität vorgesehen über {exp}, sondern über {dev}: {why}.","msg_uplink_path_ko":"Seit mehr als einer Prüfung geht der Datenverkehr über {dev} statt über {exp}: {why}. Prüfen Sie die Priorität der Verbindungen und den Router.","msg_uplink_path_ko_ok":"Der Datenverkehr geht wieder über die erwartete Verbindung (nach {min} min).","msg_uplink_path_ok":"Der Datenverkehr geht wieder über die erwartete Verbindung (nach {min} min).","msg_uplink_prio":"Verbindungspriorität: {mode}, zuerst {first}.","msg_uplink_refused":"Prioritätsänderung abgelehnt: {why}.","mw_con_ap":"den Wiederherstellungs-Hotspot","mw_con_eth":"das Kabel","mw_con_sta":"das Haupt-WLAN","mw_con_wfb":"das Ersatz-WLAN","mw_dev_none":"keine Schnittstelle","mw_e_check":"beim Zurücklesen nicht bestätigt","mw_e_dish":"von der Schüssel abgelehnt","mw_e_gone":"von der Schüssel nicht mehr angeboten","mw_e_noans":"keine Antwort","mw_e_parse":"Antwort nicht lesbar","mw_e_perm":"in dieser Version nicht unterstützt","mw_e_refl":"die Schüssel hat die Schema-Anfrage abgelehnt","mw_e_unimpl":"Anfrage dieser Schüssel-Firmware unbekannt","mw_err_confirm":"die neue Version konnte nicht bestätigt werden","mw_err_dl":"Download fehlgeschlagen","mw_err_dns":"Servername nicht gefunden (DNS)","mw_err_http":"Serverfehler","mw_err_img":"ungültiges Image","mw_err_manifest":"ungültige Update-Informationen","mw_err_md5":"Prüfsumme stimmt nicht","mw_err_mem":"nicht genug freier Speicher, um die Prüfung zu starten","mw_err_net":"kein Netzwerk","mw_err_plat":"das Gerät konnte das neue Image nicht prüfen oder starten","mw_err_power":"die Ventilversorgung hat nicht abgeschaltet","mw_err_sig":"ungültige Signatur","mw_err_timeout":"der Server hat nicht rechtzeitig geantwortet","mw_err_tls":"sichere Verbindung fehlgeschlagen","mw_exp_eth":"das Kabel","mw_exp_wifi":"das WLAN","mw_f_days":"Tage","mw_f_dur":"Dauer","mw_f_enable":"aktiviert","mw_f_every_n":"Intervall in Tagen","mw_f_from":"erster Tag","mw_f_mode":"Modus","mw_f_start":"Startzeit","mw_first_eth":"das Kabel","mw_first_wifi":"das WLAN","mw_from_ap":"den Wiederherstellungs-Hotspot","mw_from_eth":"das Kabel","mw_from_wifi":"das WLAN","mw_how_auto":"automatisch","mw_how_boot":"BOOT-Taste","mw_how_btn":"Taste","mw_how_cli":"Konsole","mw_how_dhcp":"vom Router erhalten (DHCP)","mw_how_manual":"vom Installateur eingestellte Adresse","mw_how_page":"Einstellungsseite","mw_how_restore":"Wiederherstellung einer Sicherung","mw_how_static":"fest (statisch)","mw_how_wizard":"Ersteinrichtung","mw_if_eth":"das Kabel","mw_if_wifi":"das WLAN","mw_ip_all":"alle Adressen","mw_k_defer":"Update-Aufschub um 3 Tage","mw_k_net.ssid":"das Haupt-WLAN","mw_k_net.wfb":"das Ersatz-WLAN","mw_k_ps":"Energiesparmodus","mw_k_rb_hour":"Neustartzeit für Updates","mw_k_snow":"Schneeschmelzmodus","mw_mode_auto":"automatisch","mw_mode_manual":"manuell","mw_on_off":"deaktiviert","mw_on_on":"aktiviert","mw_role_admin":"Installateur","mw_role_user":"Benutzer","mw_rr_brownout":"Einbruch der Versorgungsspannung","mw_rr_deepsleep":"Aufwachen aus dem Schlaf","mw_rr_ext":"Reset-Pin","mw_rr_int_wdt":"Interrupt-Watchdog","mw_rr_other":"andere Ursache","mw_rr_panic":"Firmware-Absturz","mw_rr_poweron":"Einschalten","mw_rr_sw":"Software-Neustart","mw_rr_task_wdt":"Task-Watchdog","mw_rr_wdt":"Watchdog","mw_slot_fb":"dem Ersatz-WLAN","mw_slot_lan":"dem kabelgebundenen Netz","mw_slot_pri":"dem Haupt-WLAN","mw_snow_ALWAYS_OFF":"immer aus","mw_snow_ALWAYS_ON":"immer an","mw_snow_AUTO":"automatisch","mw_src_ha":"Home Assistant","mw_src_s1":"Programm 1","mw_src_s2":"Programm 2","mw_src_s3":"Programm 3","mw_src_web":"von Hand, über die Seite","mw_to_ap":"den Wiederherstellungs-Hotspot","mw_to_eth":"das Kabel","mw_to_wifi":"das WLAN","mw_up_down":"fehlt","mw_up_up":"vorhanden","mw_v_public":"öffentliche Seite","mw_v_station":"nur Stationszugang","mw_via_ap":"den Wiederherstellungs-Hotspot","mw_via_eth":"das Kabel","mw_via_lan":"das lokale Netzwerk","mw_via_wifi":"das WLAN","mw_what_ap":"Hotspot","mw_what_hakey":"API-Schlüssel","mw_what_rain":"Regen","mw_what_wfb":"Reserve-WLAN","mw_what_wifi":"WLAN","mw_what_wind":"Wind","mw_why_accepted":"vom Installateur akzeptiert","mw_why_ap_stop":"durch einen Befehl ausgeschaltet","mw_why_ap_time":"Zeitlimit erreicht","mw_why_ap_up":"das Gerät ist mit dem Netz verbunden","mw_why_ap_user":"vom Benutzer angefordert","mw_why_assoc":"der Access Point hat die Verbindung abgelehnt. Möglicherweise sind zu viele Geräte verbunden oder ein Gerätefilter ist aktiv","mw_why_auth":"der Access Point hat die Anmeldung nicht abgeschlossen. Das Passwort prüfen; ein schwaches Signal führt zum selben Fehler","mw_why_dev":"Entwicklerwerkzeuge","mw_why_dhcp":"der Router hat keine Adresse vergeben. Seinen DHCP-Dienst prüfen oder eine feste Adresse einstellen","mw_why_factory":"Werkseinstellungen","mw_why_force":"trotzdem angefordert, nachdem die Prüfung des alten Hauptnetzes fehlgeschlagen war","mw_why_gw":"der Router hat unter der eingegebenen Gateway-Adresse nicht geantwortet","mw_why_gw_ko":"der Router antwortet nicht. Prüfen, ob er eingeschaltet ist, oder die Adresseinstellungen","mw_why_ha":"Neustart aus Home Assistant","mw_why_img":"ungültiges Image","mw_why_io":"sie konnten nicht in den Speicher geschrieben werden","mw_why_load":"das System hat sie nicht angenommen","mw_why_lost":"der Access Point ist nicht mehr zu empfangen. Prüfen, ob er eingeschaltet ist, und das Signal","mw_why_metric":"die Standardroute der anderen Verbindung hat die niedrigere Metrik","mw_why_network":"Netzwerkeinstellungen geändert","mw_why_no_ap":"Netz nicht gefunden. Prüfen, ob der Access Point eingeschaltet und in Reichweite ist, den Netzwerknamen und ob das Netz wie eingestellt geschützt ist","mw_why_no_cfg":"kein Netz eingerichtet","mw_why_no_ext":"der Router antwortet, seine Internetverbindung nicht. Den Router oder die Leitung des Anbieters prüfen","mw_why_no_link":"das Kabel hat keine Verbindung. Das Netzwerkkabel und den Anschluss am Switch oder Router prüfen","mw_why_no_net":"keines der eingerichteten Netze ist erreichbar","mw_why_nogw":"die erwartete Verbindung hat keine Standardroute","mw_why_noroute":"das System hat keinen Weg ins Internet","mw_why_offline":"das Gerät war nicht verbunden","mw_why_other":"nicht eingeordneter Fehler","mw_why_paired":"Adresse festgelegt","mw_why_portal":"das Netz verlangt eine Anmeldung auf einer Webseite, bevor es Zugang zum Internet gibt","mw_why_power":"Einschalten","mw_why_prod":"für ein anderes Produkt bestimmt","mw_why_product":"Produktwechsel","mw_why_req":"Neustart angefordert","mw_why_restore":"Wiederherstellung einer Sicherung","mw_why_rule":"eine Routing-Regel leitet den Verkehr anderswohin","mw_why_sec":"das Netz wurde gefunden, aber sein Schutz passt nicht zum eingestellten. Die Sicherheitseinstellungen des Access Points prüfen","mw_why_seen":"neue Adresse zurückgehalten","mw_why_setup":"Ende der Ersteinrichtung","mw_why_sig":"ungültige Signatur","mw_why_test":"die Prüfung der neuen Einstellungen ist fehlgeschlagen","mw_why_unknown":"Ursache nicht aufgezeichnet","mw_why_update":"Firmware-Update","mw_why_user":"Neustart vom Benutzer angefordert","mw_why_weak":"das Netz wird empfangen, aber das Signal ist zu schwach. Das Gerät oder den Access Point näher zusammenbringen","mw_why_wifi":"das WLAN wurde nicht erreicht","next":"Nächster Start","next_day":"Nächster Tag","next_week":"Nächste Woche","no_irr":"Keine Bewässerung an diesem Tag.","now_run":"Bewässerung läuft","ntp":"NTP-Server","offline":"Gerät nicht erreichbar","ok":"OK","ovl":"Überschneidung","ovl_ban":"{count} Zonen gleichzeitig offen {from}–{to}: {zones}","pause":"Programme pausieren","paused":"Programme pausiert","pick_date":"Tag wählen","pick_day":"Mindestens einen Tag wählen.","pick_zone":"Mindestens eine Zone einbeziehen.","prev_day":"Vorheriger Tag","prev_week":"Vorherige Woche","r":"Schnell","rain":"Regen","rain_attr":"Attribut (optional)","rain_badv":"Kein Zahlenwert (falsche Entität oder Attribut?)","rain_ent":"Regen-Entität letzte 24 h (entity_id)","rain_old":"Wert älter als 6 h: ignoriert","rain_skip":"Regenaussetzung","rain_thr":"Schwelle","rainskip":"Starts wegen Regen übersprungen","rainskip_nx":"Nächster Start, überdachte Zone: {zone}, {when}.","rainskip_sh":"Vor Regen geschützte Zonen starten trotzdem.","restart_b":"Neu starten","rtc":"RTC-Uhr","rtc_abs":"nicht erkannt","rtc_bad":"vorhanden, Uhrzeit verloren (Batterie?)","rtc_ok":"vorhanden, Zeit gültig","s":"System","saved":"Gespeichert","sec":"Sicherheit","seq_hdr":"Zonen in Reihenfolge","signal":"Signal","silence":"Alarm stummschalten","slot":"Slot","st":"Status","start":"Start","sunrise":"Sonnenaufgang","sunset":"Sonnenuntergang","time":"Datum und Uhrzeit","tls_crt":"Zertifikat-Fingerabdruck (SHA-256)","tls_note":"Das Zertifikat erstellt das Gerät selbst, daher zeigen Browser beim ersten Mal eine Warnung. Prüfen Sie vor dem Akzeptieren, dass der im Browser angezeigte Fingerabdruck mit diesem übereinstimmt.","tls_spki":"Schlüssel-Fingerabdruck (SHA-256)","today":"heute","turn_off_slot":"Slot {slot} ausschalten","tz":"Zeitzone","un_i":"Imperial","un_m":"Metrisch","uni":"In Schnellsequenz","units":"Maßeinheiten","up":"Nach oben","uptime":"Läuft seit","vp":"Ventilversorgung","vp_off":"Aus","vp_on":"Ein","w_dir":"Richtung","w_gust":"Böe","w_spd":"Geschwindigkeit","w_thr_g":"Schwelle Böe","w_thr_u":"Schwelle Mittel (10 min)","wd_e":"O","wd_n":"N","wd_ne":"NO","wd_nw":"NW","wd_s":"S","wd_se":"SO","wd_sw":"SW","wd_w":"W","wfb_chip":"Reserve-WLAN","wifi":"WLAN","wind_h":"Wind","wind_ign":"Wind ignorieren","wind_ignd":"Wind bis zum Ende dieses Zyklus ignoriert","wind_nosrc":"Keine Wetterquelle: in der Karte Wetter wählen","wind_over_nx":"Wind über der Schwelle: die nächsten geplanten Starts warten, bis er nachlässt.","wp":"Windpause","wp_res":"Fortsetzung voraussichtlich {time} (in {dur}), nach 10 min unter den Schwellen","wp_skip":"Bleibt der Wind stark, entfällt der Rest des Zyklus um {time}, wenn das Fenster endet","wp_win":"Fenster bis {time}","wp_zs":"Pausiert: {list}","ws_now":"Uhrzeit des Telefons","ww":"Warten, bis der Wind nachlässt","ww_zs":"Wartend: {list}","wx":"Wetter","wx_24":"24 h","wx_7":"7 Tage","wx_c":"Koeffizienten","wx_c_off":"Dauer-Anpassung aus: es werden keine Koeffizienten berechnet. Einschalten unter System → Wetter.","wx_g":"Diagramme","wx_s":"Sensoren","wxp_0":"Nur Zugang zur Station","wxp_0h":"Ohne Anmeldung ist nur die Anmeldeseite zu sehen.","wxp_nosrc":"Keine Wetterquelle eingestellt: Die öffentliche Seite wird noch nicht gezeigt.","x_all_zones":"Alle Zonen","x_bad_ent":"Entitäts-ID wie sensor.rain_today","x_close_q":"Alle Zonenventile schließen?","x_closed":"Geschlossen","x_d":"T","x_device":"Gerät","x_diag":"Diagnose","x_down":"Nach unten","x_eco_none":"Alle Felder der letzten Übertragung stehen bereits unter Sensoren","x_eco_pair":"Kopplung","x_end":"endet","x_ev_all":"Alle anzeigen","x_ev_end":"{zone}: beendet","x_ev_less":"Weniger anzeigen","x_ev_none":"Keine Ereignisse in den letzten 48 Stunden","x_ev_run":"{zone}: gestartet, {min} min","x_ev_set1":"Slot {slots} geschrieben für {count, plural, one {# Zone} other {# Zonen}}","x_ev_setn":"Slots {slots} geschrieben für {count, plural, one {# Zone} other {# Zonen}}","x_feed_stale":"Wetterstation aktualisiert nicht","x_feed_unpaired":"Wetterstation nicht gekoppelt","x_full_day":"Ganzer Tag","x_fwm":"Firmware-Updates","x_fwsrc":"Update-Quelle","x_irrigation":"Bewässerung","x_log":"Ereignisse","x_man_open":"Manuelles Öffnen","x_no":"Nein","x_no_dev":"Kein Irry-Gerät in Home Assistant gefunden.","x_no_svc":"Irry-Aktionen nicht gefunden: Gerätefirmware aktualisieren, dann die ESPHome-Integration neu laden","x_open":"Offen","x_ovl_pos":"{count, plural, one {# mögliche Überschneidung} other {# mögliche Überschneidungen}} (programmierte Dauern)","x_ovl_poss":"Mögliche Überschneidung","x_ovl_sum":"{count, plural, one {# Überschneidung} other {# Überschneidungen}}, bis zu {max} Zonen gleichzeitig","x_ovl_today":"{count} mit den heutigen Dauern","x_planned":"Geplant","x_position":"Verwendete Position","x_pressure":"Luftdruck","x_problems":"Probleme","x_pt":"Bepflanzung","x_rain_daily":"Tagesregen","x_rain_day":"Regen {rain} {u}","x_rain_unit":"Einheit des Werts ist nicht mm: Wert ignoriert","x_restart_q":"Gerät neu starten?","x_saving":"Speichern…","x_sec_ev":"Letztes Sicherheitsereignis","x_sec_for":"{ip} für {d}","x_sec_list":"Gesperrt bis","x_sec_lock":"Anmeldesperre","x_sec_until":"{ip} bis {t}","x_station":"Station","x_sun":"Sonne","x_tab_now":"Aktuell","x_tail":"Fortsetzung vom Vortag","x_today_est":"≈ {min} min heute","x_tsrc":"Zeitquelle","x_tvalid":"Uhrzeit gültig","x_un_auto":"Automatisch (Zeitzone)","x_unav":"Nicht verfügbar","x_wd_collecting":"Wetterdaten werden gesammelt","x_wd_ene":"ONO","x_wd_ese":"OSO","x_wd_fallback":"Wetterdaten unvollständig: Ersatzwerte in Gebrauch","x_wd_missing":"Wetterdaten fehlen","x_wd_nne":"NNO","x_wd_nnw":"NNW","x_wd_sse":"SSO","x_wd_ssw":"SSW","x_wd_wnw":"WNW","x_wd_wsw":"WSW","x_wdata":"Wetterdaten","x_why_hist":"gedrückt halten für den Verlauf","x_why_noalarm":"Kein Alarm aktiv","x_why_nozone":"Keine Zone offen","x_wifi_fb":"Mit dem Ersatz-WLAN verbunden","x_wifi_pri":"Primär","x_wind_over":"Wind über Schwelle","x_wind_res":"Fortsetzung nach Wind","x_wsrc":"Wetterquelle","x_yes":"Ja","x_zf":"Zonenfaktor","x_zname":"Zonenname","x_zone_n":"Zone {n}","x_zoom":"Nur Bewässerungszeiten","z_off":"Kein Programm","zones":"Zonen"},"fr":{"acc_admin":"Installateur","acc_user":"Utilisateur","active":"Actif","all":"Toutes","allok":"Tout va bien","applied":"Créneau {slot} écrit sur {count, plural, one {# zone} other {# zones}}","apply":"Appliquer au créneau {slot}","aux_def":"Aux","aux_m":"Mode Aux","aux_m_last":"Au démarrage : dernier état","aux_m_off":"Au démarrage : toujours OFF","aux_m_on":"Au démarrage : toujours ON","aux_m_sync":"Synchronisé avec les zones","aux_name":"Nom Aux","aux_tof":"Délai d’arrêt (s)","aux_ton":"Délai de marche (s)","buz":"Alarme sonore","buz_from":"Silence de","buz_h":"Tant qu’une alarme est active (par exemple heure non valide), le buzzer émet 3 bips courts toutes les 30 s ; il bipe aussi à l’ouverture ou à la fermeture d’une vanne. Couper l’alarme, ou un appui court sur le bouton BOOT, l’arrête jusqu’à la fin de l’alarme. La plage de silence ne s’applique pas si l’heure n’est pas valide.","buz_off":"Désactivée","buz_on":"Activée","buz_q":"Plage de silence","buz_to":"À","cfg":"Configuration","ch_ha_lost":"Home Assistant non connecté","ch_net_lost":"Wi-Fi non connecté","ch_rain_bad":"Pluie : {why}","ch_time_bad":"Heure non valide","ch_trial":"Essai réseau en cours","ch_wind_old":"Vent : données absentes ou anciennes, l’arrosage a lieu","close_all":"Tout fermer","day_list":"Liste du jour","days":"Jours","days_u":"jours","dm_even":"Pairs","dm_every":"Tous les N","dm_odd":"Impairs","dm_week":"Semaine","dur":"Durée","dur_zone":"Durée par zone","e_adminpwd":"Mot de passe installateur incorrect","e_alt":"Altitude entre {lim_alt_lo} et {lim_alt_hi} m","e_appwd":"Le mot de passe du point d’accès doit comporter de {lim_appw_lo} à {lim_appw_hi} caractères","e_auth":"Session expirée : reconnectez-vous","e_aux":"Commande Aux non valide","e_aux_ota":"Mise à jour du firmware en cours : Aux ne peut pas être commandé maintenant","e_aux_sync":"Aux suit les vannes (mode Sync)","e_aux_zone":"Aux indisponible : R8 est une zone","e_auxdly":"Délais Aux : marche de {lim_aux_on_lo} à {lim_aux_on_hi} s, arrêt de {lim_aux_off_lo} à {lim_aux_off_hi} s","e_auxlabel":"Nom Aux trop long : {lim_lbl} octets au maximum (lettres accentuées et emoji en occupent plusieurs)","e_auxmode":"Mode Aux non valide","e_bad_request":"Requête non valide","e_badlogin":"Utilisateur ou mot de passe incorrect","e_bk_busy":"Une autre opération est en cours : réessayez dans un instant","e_bk_crypt":"Échec du chiffrement de la sauvegarde dans l’appareil : réessayez et, si cela se reproduit, redémarrez l’appareil","e_bk_expired":"La sauvegarde n’est plus disponible : créez-la à nouveau","e_bk_factory":"Indisponible avant la première configuration","e_bk_file":"Fichier de sauvegarde non valide","e_bk_nofile":"Aucun fichier de sauvegarde en attente : envoyez-le à nouveau","e_bk_pending":"Mise à jour du firmware en cours ou en vérification : réessayez plus tard","e_bk_prod":"La sauvegarde appartient à un autre produit","e_bk_pwd":"Mot de passe erroné ou fichier endommagé : rien n’a été modifié","e_bk_pwd_len":"Le mot de passe doit comporter de {min} à {max} caractères","e_bk_pwfmt":"La sauvegarde contient des mots de passe sous une forme que ce firmware n’accepte pas : rien n’a été modifié","e_bk_ram":"Mémoire libre insuffisante : redémarrez l’appareil et réessayez","e_bk_size":"Fichier trop volumineux : ce n’est pas une sauvegarde","e_bk_val":"Valeur non valide dans la sauvegarde ({it}) : rien n’a été modifié","e_bk_valves":"Des vannes sont ouvertes : fermez-les d’abord","e_bk_var":"La sauvegarde provient d’un autre modèle de carte : rien n’a été modifié","e_bk_ver":"Format de sauvegarde non pris en charge par ce firmware","e_buzzer":"Réglage du son d’alarme non valide (avec plage de silence, début et fin doivent être différents)","e_clock":"Heure du téléphone non valide","e_clock_valid":"L’heure est déjà valide (synchronisée par le réseau)","e_confirm":"Saisissez FACTORY pour confirmer","e_csrf":"Requête refusée : rechargez la page","e_cur_req":"Saisissez le mot de passe actuel","e_curpwd":"Mot de passe actuel incorrect","e_days":"Jours non valides","e_dns1":"DNS 1 non valide","e_dns2":"DNS 2 non valide","e_dur":"Durée non valide","e_eco_nocand":"Aucune nouvelle adresse de passerelle à accepter","e_eco_nodump":"Rien reçu d’une passerelle Ecowitt depuis le dernier redémarrage","e_ent":"Entité non valide (ex. sensor.rain_24h)","e_etr":"Référence entre {lim_etr_lo} et {lim_etr_hi} mm","e_factory":"Appareil en première configuration : terminez d’abord la configuration","e_from":"Premier jour de « tous les N jours » non valide","e_fw_busy":"Une autre opération est en cours : réessayez dans un instant","e_fw_debug_auto":"Une version développeur n’installe pas les mises à jour automatiquement : choisissez Notifier ou Arrêt","e_fw_force":"Cette version doit être confirmée dans l’application","e_fw_img":"Mise à jour refusée : cette image n’est pas pour cet appareil","e_fw_key":"Mise à jour refusée : la signature ne correspond pas à la clé de cet appareil (image signée avec une autre clé, par exemple une version de test, ou modifiée après la signature)","e_fw_mem":"Mémoire libre insuffisante pour le moment : réessayez dans une minute","e_fw_min":"Mise à jour refusée : ce produit n’accepte pas de fichier d’une version antérieure à {min}","e_fw_none":"Aucune mise à jour disponible : vérifiez à nouveau","e_fw_off":"La mise à jour depuis internet est désactivée","e_fw_old":"Mise à jour refusée : le fichier n’a pas de version de firmware lisible","e_fw_rejected":"Cette version a été écartée","e_fw_sig":"Mise à jour refusée : le bloc de signature est mal formé (fichier corrompu)","e_fw_timeout":"Mise à jour non vérifiée à temps (appareil occupé) : chargez-la à nouveau","e_fw_unsigned":"Mise à jour refusée : image non signée. Les versions de production n’acceptent qu’un firmware signé par le fabricant ; un firmware personnel s’installe par USB.","e_fw_window":"Pas maintenant : vannes ouvertes, un programme dans les 10 minutes ou une pause pour le vent","e_fw_write":"Mise à jour échouée à l’écriture : l’appareil garde le firmware actuel","e_generic":"Erreur : {err}","e_gw":"Passerelle non valide","e_gw_subnet":"Passerelle hors du sous-réseau","e_https_down":"La connexion sécurisée (HTTPS) n’est pas active : les mots de passe ne peuvent pas être envoyés pour l’instant. Réessayez dans une minute ; si cela continue, redémarrez l’appareil","e_https_required":"Cette modification exige la connexion sécurisée : ouvrez la page en https","e_ip":"Adresse IP non valide","e_ip_gw":"L’IP et la passerelle sont identiques","e_ip_host":"IP non utilisable dans ce sous-réseau","e_label":"Nom de zone trop long : {lim_lbl} octets au maximum (lettres accentuées et emoji en occupent plusieurs)","e_label_req":"Saisissez un nom","e_lang":"Langue non prise en charge","e_lat":"Latitude entre {lim_lat_lo} et {lim_lat_hi}","e_limit":"Programme refusé : plus de 3 zones ouvertes en même temps","e_limit_at":"Programme refusé : {count} zones ouvertes en même temps (max 3) · {when} {from}–{to} · {zones}","e_locked":"Trop de mots de passe erronés depuis cette adresse : réessayez dans {t}.","e_log_io":"Le journal n’a pas pu être lu dans la mémoire de l’appareil : réessayez ; si l’erreur persiste, redémarrez l’appareil","e_lon":"Longitude entre {lim_lon_lo} et {lim_lon_hi}","e_lost":"Cette page a perdu l’appareil : rechargez-la. Si le navigateur demande à nouveau d’accepter le certificat, acceptez-le ; si la page ne s’ouvre pas, vérifiez que l’appareil est allumé","e_manmax":"Arrosage manuel max : de {lim_man_lo} à {lim_man_hi} minutes","e_mask":"Masque de sous-réseau non valide","e_mem":"Mémoire de l’appareil insuffisante : réessayez dans un instant","e_met":"Réglages météo non valides","e_meth":"Méthode d’irrigation non valide","e_mode":"Mode de répétition non valide","e_n":"Intervalle « tous les N jours » non valide","e_name":"Nom de l’appareil : {lim_name} octets au maximum (lettres accentuées et emoji en occupent plusieurs), sans caractères de contrôle","e_net":"L’appareil ne répond pas : vérifiez la connexion et réessayez","e_no_clock":"Tous les N jours demande une date de début : l’horloge de l’appareil n’est pas réglée","e_no_day":"Choisissez au moins un jour de la semaine","e_no_wfb":"Aucun réseau de secours enregistré","e_no_zone":"Choisissez au moins une zone","e_nodata":"Pas encore de journée complète de données : réessayez demain.","e_not_factory":"Configuration déjà terminée : rechargez la page","e_notrial":"Non confirmé : l’essai réseau est terminé, voir son résultat.","e_nowind":"Aucune pause vent en cours","e_ntf_seq":"Message inconnu","e_ntf_wait":"Un test vient d’être envoyé : attendez quelques secondes","e_ntp":"Serveur NTP non valide","e_off":"Liste des créneaux à désactiver non valide","e_on":"Valeur non valide pour la radio Wi-Fi : allumée ou éteinte","e_open_limit":"3 zones déjà ouvertes : fermez-en une d’abord","e_ota_busy":"Impossible pour l’instant : mise à jour en cours ou nouveau firmware encore en vérification","e_ota_factory":"Mise à jour indisponible avant la configuration initiale","e_ota_pv":"Mise à jour du firmware en cours ou en vérification : les vannes ne peuvent pas encore s’ouvrir","e_par_mid":"Avec les jours pairs ou impairs, la séquence doit finir avant minuit : commencez plus tôt ou raccourcissez-la.","e_pause":"Valeur de suspension non valide : 0 ou 1","e_pfx":"Préfixe non valide (par ex. sensor.gw2000a)","e_plan_busy":"L’appareil est occupé : la modification n’a pas été enregistrée, réessayez dans un instant","e_pri_open":"Le réseau principal n’a pas de mot de passe : un réseau ouvert ne peut pas être le secours","e_prio":"Priorité non valide : choisissez automatique, ou manuelle avec le chemin qui passe en premier","e_pwd":"Le mot de passe doit comporter de {lim_pw_lo} à {lim_pw_hi} caractères","e_pwd2":"Les mots de passe ne correspondent pas","e_pwd_common":"Ce mot de passe fait partie des plus courants : choisissez-en un autre","e_pwd_ctx":"Le mot de passe ne doit pas contenir le nom du produit ou de l’appareil","e_r8":"Mode R8 non valide","e_rate":"Trop de tentatives : patientez un instant et réessayez.","e_role":"Réservé à l’installateur","e_rtc":"Horloge RTC non détectée : Sans réseau indisponible","e_rtcsim":"Mode RTC non valide","e_seq":"Séquence des zones non valide","e_sl_addr":"Adresse d’antenne invalide : une adresse IPv4, ou vide pour automatique","e_sl_key":"Réglage Starlink inconnu","e_sl_val":"Valeur hors plage pour ce réglage Starlink","e_slot":"Programme non valide","e_slot_item":"Élément de programme non valide","e_solo":"Indisponible en Sans réseau","e_srv_busy":"L’appareil traite une autre requête : réessayez dans un instant","e_ssid":"Saisissez le nom du réseau","e_sta_key":"Le mot de passe du réseau utilisé ne peut pas être relu : un essai raté ne pourrait pas y revenir, rien n’a été changé.","e_start":"Heure de début non valide","e_step":"Étape de configuration non reconnue : rechargez la page","e_thr":"Seuil non valide ({lim_thr_lo}–{lim_thr_hi})","e_timeout":"Délai de la requête dépassé : réessayez","e_tls_none":"Certificat pas encore prêt","e_too_big":"Requête trop volumineuse","e_trial":"Essai réseau en cours","e_tz":"Fuseau horaire non valide","e_units":"Système d’unités non valide","e_upd_id":"Composant inconnu : rechargez la page","e_upd_nocfm":"Rien à confirmer : rechargez la page","e_upd_pol":"Mode non disponible dans cette version","e_utf8":"Texte avec un encodage de caractères invalide (pas UTF-8) : non enregistré","e_wfb_pwd":"Mot de passe du réseau de secours : {lim_wpw_lo} à {lim_wpw_hi} caractères","e_wfb_same":"Le réseau de secours doit être différent du réseau principal","e_wind":"Seuil hors plage (0 = désactivé)","e_window_closed":"Le temps pour configurer la passerelle est écoulé : redémarrez la passerelle ou débranchez et rebranchez le câble réseau 3 fois de suite, sans attendre plus de 20 secondes entre deux étapes, puis réessayez.","e_wpwd":"Le mot de passe Wi-Fi doit comporter de {lim_wpw_lo} à {lim_wpw_hi} caractères (vide pour les réseaux ouverts)","e_wxp":"Choisissez l’option de la page météo","e_wzone":"Zone Wi-Fi absente de la liste de l’appareil","e_zone":"Zone non valide","empty":"Créneau vide","es_bgt":"Température de globe noir","es_calc":"calculé","es_cap":"Condensateur","es_co2":"CO₂","es_co2d":"CO₂ moyenne 24 h","es_co2i":"CO₂ console","es_co2id":"CO₂ console moyenne 24 h","es_cons":"Console","es_depth":"Niveau d’eau","es_dp":"Point de rosée","es_g_air":"Qualité de l’air","es_g_bat":"Batteries","es_g_ch":"Canaux supplémentaires","es_g_in":"Intérieur (passerelle)","es_g_oth":"Autres capteurs","es_g_out":"Extérieur","es_g_rain":"Pluie","es_g_soil":"Sol et feuilles","es_g_unk":"Autres champs","es_g_wind":"Vent","es_in_h":"Mesurées par le capteur de la passerelle, à l’intérieur : à titre indicatif, jamais utilisées pour l’ajustement météo.","es_leak":"Fuite d’eau","es_leak_n":"sec","es_leak_y":"fuite !","es_ltd":"Distance de la foudre","es_ltn":"Éclairs détectés","es_ltt":"Dernier éclair","es_lux":"Éclairement","es_lw":"Humectation foliaire","es_no":"non","es_pm":"Particules","es_pm25":"PM2.5","es_pm25d":"PM2.5 moyenne 24 h","es_pmd":"Particules moyenne 24 h","es_r1":"Dernière heure","es_rd":"Aujourd’hui","es_re":"Épisode","es_rm":"Mois","es_rnow":"Il pleut","es_rr":"Intensité","es_rt":"Total","es_rw":"Semaine","es_ry":"Année","es_sec":"Conductivité du sol","es_sm":"Humidité du sol","es_st":"Température du sol","es_tf":"Ressenti","es_uv":"Indice UV","es_vpd":"Déficit de pression de vapeur","es_wbgt":"WBGT","es_wc":"Refroidissement éolien","es_wd10":"Direction moyenne 10 min","es_wg":"Rafale","es_wgx":"Rafale max du jour","es_ws10":"Vitesse moyenne 10 min","es_yes":"oui","every_n":"Tous les","find":"Localiser l’appareil","find_ok":"LED et buzzer actifs pendant 10 s","from":"À partir du","fw":"Firmware","fw_cur":"Version installée","fw_err":"Échec de la mise à jour : {err}","fwm_auto":"Automatique","fwm_ntf":"Notifier seulement","fwm_off":"Désactivée","fwn":"Mise à jour depuis internet","fwn_av":"Version {ver} disponible","fwn_avm":"Version {ver} disponible (installation manuelle uniquement)","fwn_check":"Rechercher des mises à jour","fwn_chk":"Vérification…","fwn_go":"Installer {ver}","fwn_inst":"Installation…","fwn_last":"Dernière vérification","fwn_notes":"Notes de version","fwn_off":"Mise à jour depuis internet désactivée : aucune vérification.","fwn_ok":"À jour","fwn_rej_rb":"Version {ver} disponible, écartée après une mise à jour échouée","fwn_ver":"Mise à jour en cours de vérification : patientez environ une minute.","g":"Jour","h":"h","h_man":"à la main (appli web, HA)","h_met":"météo","h_none":"Aucun enregistrement pour ce jour.","h_o10":"ignorée : zones pleines","h_o11":"fermée : vent","h_o12":"sautée : vent","h_o13":"fermée : suspendu","h_o14":"sautée : saut d’horloge","h_o2":"arrêtée à la main","h_o3":"fermée : pluie","h_o4":"Tout fermer","h_o5":"limite manuelle","h_o6":"mise à jour du firmware","h_o7":"interrompue : redémarrage ou coupure","h_o8":"ignorée : pluie","h_o9":"ignorée : en pause","h_part":"Historique partiel : la journée était pleine, les premiers enregistrements ont été écrasés.","h_real":"réellement arrosé","h_res":"reprise","h_web":"appli web","in_prog":"en cours","ip":"Adresse IP","lk_bans":"Adresses bloquées","lk_e_cert_regen":"Certificat régénéré","lk_e_fail":"Mot de passe erroné","lk_e_lock":"Bloquée","lk_e_logout":"Déconnexion","lk_e_ok":"Connexion","lk_e_pwd_change":"Mot de passe modifié","lk_e_refused":"Refusée pendant le blocage","lk_e_unlock":"Débloquée","lk_fails":"Mots de passe erronés depuis le démarrage","lk_nob":"Aucune adresse bloquée","lk_noev":"Aucun événement","lk_t":"Tentatives de connexion","loading":"Chargement…","m_alt":"Altitude","m_batt":"Batterie du réseau de capteurs","m_batt_low":"faible","m_batt_ok":"ok","m_cal":"Calibrer","m_data":"Données","m_days":"{count} jours","m_eco":"Ecowitt","m_eco_none":"Non associée","m_eco_rx":"Dernier envoi","m_et0y":"ET0 d’hier","m_etr":"ET0 de référence (100 %)","m_etr_h":"Évapotranspiration journalière pour laquelle les durées programmées sont justes : {ref} est une journée d’été typique. Calibrer la déduit des derniers jours, pour que les durées d’aujourd’hui restent celles programmées.","m_f":"Facteur de la pelouse de référence","m_fao":"Complète","m_ha":"Home Assistant","m_harg":"Simple","m_hist":"Derniers jours","m_lat":"Latitude","m_lon":"Longitude","m_meth":"Adaptation des durées","m_none":"Aucune","m_o_d":"par défaut","m_o_h":"Home Assistant","m_o_m":"manuelle","m_o_p":"pression de la station","m_o_t":"fuseau horaire","m_off":"Désactivée","m_pa":"Pression absolue","m_pfx":"Préfixe de la station météo (Home Assistant)","m_pr":"Pression relative","m_psl":"Pression au niveau de la mer","m_pt_beds":"Massifs, fleurs, arbustes, haies","m_pt_cool":"Gazon de climat tempéré","m_pt_dry":"Méditerranéennes, faible besoin","m_pt_none":"Non adaptée","m_pt_tree":"Arbres, verger","m_pt_veg":"Potager","m_pt_warm":"Gazon de climat chaud","m_q_fb":"estimées : {list}","m_q_missing":"données insuffisantes : durées inchangées","m_r24":"Pluie dernières 24 h","m_rain_eco":"L’arrêt pluie utilise la passerelle Ecowitt (carte Météo).","m_res":"Aujourd’hui","m_rh":"Humidité","m_rs":"Rayonnement solaire","m_sh":"Abritée de la pluie","m_t":"Température","m_u":"Vent","m_wx":"Abritée du vent","min":"min","mixed":"Modifié par zone","mmax":"Arrosage manuel max","moon":"Lune","moon_0":"Nouvelle lune","moon_1":"Premier croissant","moon_2":"Premier quartier","moon_3":"Gibbeuse croissante","moon_4":"Pleine lune","moon_5":"Gibbeuse décroissante","moon_6":"Dernier quartier","moon_7":"Dernier croissant","moon_il":"Illumination de la lune","msg_bk_giveup":"La restauration n’a pas pu être terminée : vérifiez les réglages.","msg_bk_made":"Sauvegarde créée.","msg_bk_omit":"Sauvegarde créée sans {it} : son mot de passe n’a pas pu être lu. Une restauration conserve celui de l’appareil.","msg_bk_part":"Restauration interrompue : seule une partie des réglages a été écrite. Recommencez la restauration.","msg_bk_refused":"Restauration refusée, rien n’a été modifié : {it}.","msg_bk_restored":"Sauvegarde restaurée.","msg_bk_skip":"Restauration : {n, plural, one {# valeur non restaurée} other {# valeurs non restaurées}} ({sec}).","msg_eco_batt":"Un capteur de la station météo signale une pile faible.","msg_eco_batt_ok":"Piles de la station météo de nouveau correctes après {min} min.","msg_eco_ip":"Adresse de la passerelle météo {ip} : {why}.","msg_fw_available":"La version {v} du firmware est disponible.","msg_fw_check_error":"Impossible de lire le canal de mise à jour : {err}.","msg_fw_check_refused":"Vérification du firmware depuis Home Assistant refusée. {why}","msg_fw_error":"Échec de la mise à jour du firmware : {err}.","msg_fw_install_refused":"Installation du firmware refusée. {why}","msg_fw_installed":"Version {v} du firmware installée.","msg_fw_mode_refused":"Mode de mise à jour du firmware depuis Home Assistant refusé. {why}","msg_fw_refused":"Envoi de firmware depuis {ip} refusé. {e}","msg_fw_rejected":"Version {v} du firmware écartée : {why}.","msg_fw_rollback":"La version {v} du firmware n’a pas démarré : l’appareil est revenu à la version précédente.","msg_fw_unpublished":"Le canal des mises à jour ne publie encore rien pour cet appareil.","msg_fw_unsigned":"Firmware non signé accepté depuis {ip} (mode développeur).","msg_ha_buzzer_refused":"Réglage du son d’alarme depuis Home Assistant refusé. {why}","msg_ha_calib_refused":"Calibrage depuis Home Assistant refusé. {why}","msg_ha_etr_refused":"ET0 de référence depuis Home Assistant refusée. {why}","msg_ha_lost":"Home Assistant est déconnecté.","msg_ha_lost_ok":"Home Assistant de nouveau connecté après {min} min.","msg_http_busy":"Port {port} : {n} requêtes ont reçu « appareil occupé » pendant que l’autre port traitait une requête longue (comme l’envoi d’une mise à jour).","msg_irr_aux_refused":"Commande Aux refusée. {why}","msg_irr_close_all":"Zone {z} fermée par « Tout fermer » après {min} min.","msg_irr_daily":"Hier : {runs, plural, one {# arrosage} other {# arrosages}}, {min} min, {skips} sautés.","msg_irr_interrupted":"Zone {z} interrompue après {min} min : l’appareil a redémarré pendant qu’elle était ouverte.","msg_irr_limit_closed":"Zone {z} fermée après {min} min : limite de l’ouverture manuelle atteinte.","msg_irr_manual_full":"Zone {z} non ouverte : trop de zones déjà ouvertes.","msg_irr_never_runs":"Zone {z}, programme {s} : activé mais il ne peut jamais démarrer. {why}","msg_irr_never_runs_ok":"Tous les programmes activés peuvent de nouveau démarrer (après {min} min).","msg_irr_ota_closed":"Zone {z} fermée après {min} min : mise à jour du firmware.","msg_irr_overlap":"Les programmes ouvrent plus de zones à la fois que permis : certains départs attendront ou seront sautés.","msg_irr_overlap_ok":"Les programmes n’ouvrent plus trop de zones à la fois (après {min} min).","msg_irr_pause_closed":"Zone {z} fermée après {min} min : programmes en pause.","msg_irr_rain_closed":"Zone {z} fermée après {min} min : pluie au-dessus du seuil.","msg_irr_rapid_ok":"Réglage rapide appliqué au programme {s} : {n, plural, one {# zone} other {# zones}}.","msg_irr_rapid_refused":"Réglage rapide du programme {s} refusé. {why}","msg_irr_set_slot":"Zone {z}, programme {s} réglé.","msg_irr_set_slot_refused":"Zone {z}, programme {s} refusé. {why}","msg_irr_skip_full":"Zone {z}, programme {s} sauté : trop de zones déjà ouvertes.","msg_irr_skip_jump":"Zone {z}, programme {s} sauté : l’horloge a dépassé son heure de départ.","msg_irr_skip_pause":"Zone {z}, programme {s} sauté : programmes en pause.","msg_irr_skip_rain":"Zone {z}, programme {s} sauté : pluie au-dessus du seuil.","msg_irr_skip_wind":"Zone {z}, programme {s} sauté : vent au-dessus du seuil.","msg_irr_slot_refused":"Zone {z}, programme {s} : modification de « {f} » refusée. {why}","msg_irr_wait_line":"Zone {z}, programme {s} en attente : il démarre quand une autre zone se ferme.","msg_irr_wind_closed":"Zone {z} fermée après {min} min : vent au-dessus du seuil.","msg_irr_wind_ignore_refused":"Ignorer le vent depuis Home Assistant refusé. {why}","msg_irr_zone_done":"Zone {z} terminée après {min} min.","msg_irr_zone_open":"Zone {z} ouverte ({src}).","msg_irr_zone_refused":"Zone {z} non ouverte. {why}","msg_irr_zone_stop":"Zone {z} fermée à la main après {min} min.","msg_log_cleared":"Journal vidé par l’installateur : les messages précédents ont été supprimés.","msg_log_dropped":"{n} messages n’ont pas pu être enregistrés dans le journal : l’historique a un trou à cet endroit.","msg_log_fmt":"Un journal dans un format plus ancien (version {v}) a été trouvé et mis de côté : les messages précédents ne sont pas affichés.","msg_log_no_part":"Cet appareil n’a pas d’espace pour le journal dans sa mémoire : les messages sont perdus à chaque redémarrage. Réinstallez le firmware par câble pour corriger.","msg_met_method_invalid":"Méthode d’irrigation écrite depuis Home Assistant refusée : non valide.","msg_met_over":"Seuil dépassé : {what}.","msg_met_prefix_invalid":"Préfixe météo écrit depuis Home Assistant refusé. {why}","msg_met_rain_bad":"La valeur de pluie n’est pas utilisable : le saut pour pluie est ignoré.","msg_met_rain_bad_ok":"Valeur de pluie de nouveau utilisable après {min} min.","msg_met_rain_invalid":"Entité de pluie écrite depuis Home Assistant refusée. {why}","msg_met_rain_old":"Donnée de pluie absente ou trop ancienne : le saut pour pluie est ignoré.","msg_met_rain_old_ok":"Donnée de pluie rétablie après {min} min.","msg_met_rain_unit":"La source de pluie a une unité non acceptée : la valeur est ignorée.","msg_met_rain_unit_ok":"Unité de pluie de nouveau acceptée après {min} min.","msg_met_wind_old":"Donnée de vent absente ou trop ancienne : la pause pour vent est ignorée.","msg_met_wind_old_ok":"Donnée de vent rétablie après {min} min.","msg_met_wxp_changed":"Accès à la page météo modifié ({how}) : {v}.","msg_net_addr_ko":"{if} : connecté, mais sans adresse : {why}.","msg_net_addr_ko_ok":"{if} : adresse reçue après {min} min.","msg_net_addr_lease":"Le routeur a donné une nouvelle adresse à l’appareil : {old} → {new}. Les pages ouvertes sur {old} doivent passer à {new} ou au nom de l’appareil.","msg_net_ap_off":"Hotspot de récupération fermé : {why}.","msg_net_ap_on":"Point d’accès de récupération activé : l’appareil est joignable en se connectant à son propre réseau Wi-Fi.","msg_net_ap_on_ok":"Point d’accès de récupération désactivé après {min} min.","msg_net_ap_why":"Hotspot de récupération ouvert : {why}.","msg_net_back":"De nouveau via {to}.","msg_net_back_ko":"Retour depuis le secours refusé : {why}. L’appareil reste sur le secours.","msg_net_back_ok":"Revenu sur le réseau Wi-Fi principal depuis le secours.","msg_net_eth_lost":"Câble : pas de liaison. Vérifier le câble réseau et le port du switch ou du routeur.","msg_net_eth_lost_ok":"Câble : liaison rétablie après {min} min.","msg_net_failover":"Internet passe maintenant via {to} au lieu de via {from}.","msg_net_fallback":"Réseau Wi-Fi principal injoignable : l’appareil utilise maintenant le réseau Wi-Fi de secours. Vérifier le point d’accès du réseau principal.","msg_net_fallback_ok":"De retour sur le réseau Wi-Fi principal après {min} min sur celui de secours.","msg_net_inet_lost":"Internet non joignable via {via} : {why}.","msg_net_inet_lost_ok":"Internet de nouveau joignable via {via} après {min} min.","msg_net_link":"{if} : liaison {up}.","msg_net_lost":"Pas de connexion réseau : aucune interface de l’appareil n’est connectée. Vérifier que le routeur est allumé et que le câble ou le signal Wi-Fi arrive jusqu’à l’appareil.","msg_net_lost_ok":"Connexion réseau rétablie après {min} min.","msg_net_profile_ko":"Les réglages pour {con} n’ont pas été enregistrés : {why}. Les précédents restent utilisés.","msg_net_swap":"Réseaux Wi-Fi principal et de secours échangés.","msg_net_swap_fix":"Un échange des réseaux Wi-Fi interrompu par un redémarrage a été terminé au démarrage.","msg_net_swap_save_ko":"L’échange n’a pas pu être enregistré : rien n’a changé.","msg_net_swap_untried":"Réseaux Wi-Fi principal et de secours échangés sans essai : {why}.","msg_net_trial_cancel":"Changement de réseau annulé : les réglages précédents sont de nouveau utilisés.","msg_net_trial_inet":"Les nouveaux réglages réseau se connectent au réseau local, mais Internet n’est pas joignable par eux. Vérifier les adresses de la passerelle et du DNS.","msg_net_trial_ko":"Les nouveaux réglages réseau ne se sont pas connectés : {why}. Les précédents sont de nouveau utilisés.","msg_net_trial_ok":"Nouveaux réglages réseau confirmés et utilisés.","msg_net_trial_to":"Les nouveaux réglages réseau n’ont pas été confirmés à temps : les précédents sont de nouveau utilisés. Pour les conserver, rouvrir la page à la nouvelle adresse et confirmer avant la fin du délai.","msg_net_try":"{if} : connexion vers {slot} en cours.","msg_net_try_ko":"{if} : connexion vers {slot} échouée : {why} (code {rc}).","msg_net_try_rep":"{if} : connexion vers {slot} toujours en échec après {n} tentatives : {why}.","msg_net_up":"{if} : connexion vers {slot} établie, adresse {how}.","msg_net_wfb_del":"Réseau Wi-Fi de secours supprimé : l’appareil n’utilise plus que le réseau principal.","msg_net_wfb_set":"Réseau Wi-Fi de secours enregistré : l’appareil l’utilise quand le principal est injoignable.","msg_ntf_test":"Message de test.","msg_sec_cert":"Le certificat HTTPS a été régénéré.","msg_sec_key_new":"La clé HTTPS a changé : les navigateurs afficheront de nouveau l’avertissement. Nouvelle empreinte : {fp}","msg_sec_lock":"Adresse {ip} bloquée pendant {s} s après des mots de passe erronés.","msg_sec_login_ko":"Mot de passe erroné depuis {ip}.","msg_sec_login_ok":"Connexion en tant que {role} depuis {ip}.","msg_sec_login_unk":"Connexion refusée depuis {ip} : compte inexistant.","msg_sec_logout":"Déconnexion ({role}).","msg_sec_pwd":"Le mot de passe de l’installateur a été modifié.","msg_sec_pwd_rec":"Le mot de passe de l’installateur a été remplacé via la fenêtre de récupération, depuis {ip}.","msg_sec_rec_end":"Fenêtre de récupération fermée sans avoir été utilisée.","msg_sec_rec_open":"Fenêtre de récupération ouverte ({how}) : jusqu’à sa fermeture, un nouveau mot de passe de l’installateur peut être défini depuis le réseau local.","msg_sec_refused":"{n, plural, one {# requête refusée} other {# requêtes refusées}} depuis {ip} pendant le blocage.","msg_sec_save_ko":"Impossible d’enregistrer les adresses bloquées : un redémarrage oublie les blocages récents.","msg_sec_show":"Un secret enregistré a été affiché ({what}), demande depuis {ip}.","msg_sec_unlock":"Blocage terminé : {ip}.","msg_sec_upwd":"Le mot de passe de l’utilisateur a été modifié par : {role}.","msg_setup_wzone":"Règles Wi-Fi de {z} appliquées : la radio les confirme.","msg_setup_wzone_ko":"Règles Wi-Fi de {z} non appliquées : la radio reste sur celles de {r}.","msg_sl_addr":"Adresse de l’antenne Starlink : {how}.","msg_sl_al_dish_water":"Antenne Starlink : eau détectée dans l’antenne.","msg_sl_al_dish_water_ok":"Antenne Starlink : eau détectée dans l’antenne, terminé après {min} min.","msg_sl_al_install_pending":"Antenne Starlink : mise à jour en attente d’installation.","msg_sl_al_install_pending_ok":"Antenne Starlink : mise à jour en attente d’installation, terminé après {min} min.","msg_sl_al_is_heating":"Antenne Starlink : chauffe (fonte de neige).","msg_sl_al_is_heating_ok":"Antenne Starlink : chauffe (fonte de neige), terminé après {min} min.","msg_sl_al_low_motor_current":"Antenne Starlink : courant moteur faible.","msg_sl_al_low_motor_current_ok":"Antenne Starlink : courant moteur faible, terminé après {min} min.","msg_sl_al_lower_signal":"Antenne Starlink : signal plus faible que prévu.","msg_sl_al_lower_signal_ok":"Antenne Starlink : signal plus faible que prévu, terminé après {min} min.","msg_sl_al_mast_not_vertical":"Antenne Starlink : mât non vertical.","msg_sl_al_mast_not_vertical_ok":"Antenne Starlink : mât non vertical, terminé après {min} min.","msg_sl_al_motors_stuck":"Antenne Starlink : moteurs bloqués.","msg_sl_al_motors_stuck_ok":"Antenne Starlink : moteurs bloqués, terminé après {min} min.","msg_sl_al_no_eth_link":"Antenne Starlink : aucune liaison Ethernet.","msg_sl_al_no_eth_link_ok":"Antenne Starlink : aucune liaison Ethernet, terminé après {min} min.","msg_sl_al_obs_map_reset":"Antenne Starlink : carte des obstructions réinitialisée.","msg_sl_al_obs_map_reset_ok":"Antenne Starlink : carte des obstructions réinitialisée, terminé après {min} min.","msg_sl_al_obstructed":"Antenne Starlink : vue du ciel obstruée.","msg_sl_al_obstructed_ok":"Antenne Starlink : vue du ciel obstruée, terminé après {min} min.","msg_sl_al_power_save_idle":"Antenne Starlink : en veille (économie d’énergie).","msg_sl_al_power_save_idle_ok":"Antenne Starlink : en veille (économie d’énergie), terminé après {min} min.","msg_sl_al_psu_throttle":"Antenne Starlink : alimentation ralentie par la chaleur.","msg_sl_al_psu_throttle_ok":"Antenne Starlink : alimentation ralentie par la chaleur, terminé après {min} min.","msg_sl_al_router_water":"Antenne Starlink : eau détectée dans le routeur Starlink.","msg_sl_al_router_water_ok":"Antenne Starlink : eau détectée dans le routeur Starlink, terminé après {min} min.","msg_sl_al_slow_eth":"Antenne Starlink : liaison Ethernet lente.","msg_sl_al_slow_eth_100":"Antenne Starlink : liaison Ethernet à 100 Mb/s.","msg_sl_al_slow_eth_100_ok":"Antenne Starlink : liaison Ethernet à 100 Mb/s, terminé après {min} min.","msg_sl_al_slow_eth_ok":"Antenne Starlink : liaison Ethernet lente, terminé après {min} min.","msg_sl_al_telem_stale":"Antenne Starlink : télémétrie de l’antenne périmée.","msg_sl_al_telem_stale_ok":"Antenne Starlink : télémétrie de l’antenne périmée, terminé après {min} min.","msg_sl_al_thermal_shutdown":"Antenne Starlink : arrêtée pour surchauffe.","msg_sl_al_thermal_shutdown_ok":"Antenne Starlink : arrêtée pour surchauffe, terminé après {min} min.","msg_sl_al_thermal_throttle":"Antenne Starlink : ralentie par la chaleur.","msg_sl_al_thermal_throttle_ok":"Antenne Starlink : ralentie par la chaleur, terminé après {min} min.","msg_sl_al_unexpected_location":"Antenne Starlink : emplacement inattendu.","msg_sl_al_unexpected_location_ok":"Antenne Starlink : emplacement inattendu, terminé après {min} min.","msg_sl_al_upsu_port_slow":"Antenne Starlink : port routeur de l’alimentation lent.","msg_sl_al_upsu_port_slow_ok":"Antenne Starlink : port routeur de l’alimentation lent, terminé après {min} min.","msg_sl_cfg_ko":"Réglage Starlink {k} non modifié ({e}).","msg_sl_cfg_ok":"Réglage Starlink {k} modifié : {v}.","msg_sl_dis_account_disabled":"Service Starlink désactivé : compte Starlink désactivé.","msg_sl_dis_account_disabled_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_aviation":"Service Starlink désactivé : limites aéronautiques en vigueur.","msg_sl_dis_aviation_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_blocked_area":"Service Starlink désactivé : zone non desservie.","msg_sl_dis_blocked_area_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_blocked_country":"Service Starlink désactivé : pays non desservi.","msg_sl_dis_blocked_country_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_cell_disabled":"Service Starlink désactivé : cellule de service désactivée.","msg_sl_dis_cell_disabled_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_in_ocean":"Service Starlink désactivé : en mer sans forfait maritime.","msg_sl_dis_in_ocean_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_moving_too_fast":"Service Starlink désactivé : déplacement trop rapide pour le forfait.","msg_sl_dis_moving_too_fast_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_no_active_account":"Service Starlink désactivé : aucun compte Starlink actif.","msg_sl_dis_no_active_account_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_other":"Service Starlink désactivé : {c}.","msg_sl_dis_other_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_outside_home":"Service Starlink désactivé : hors de la région du forfait.","msg_sl_dis_outside_home_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_overage_sandbox":"Service Starlink désactivé : volume de données épuisé.","msg_sl_dis_overage_sandbox_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_roam_restricted":"Service Starlink désactivé : itinérance non permise par le forfait.","msg_sl_dis_roam_restricted_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_too_far":"Service Starlink désactivé : trop loin de l’adresse de service.","msg_sl_dis_too_far_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_unknown_location":"Service Starlink désactivé : position inconnue de l’antenne.","msg_sl_dis_unknown_location_ok":"Service Starlink réactivé après {min} min.","msg_sl_dis_unsupported_version":"Service Starlink désactivé : firmware de l’antenne plus pris en charge.","msg_sl_dis_unsupported_version_ok":"Service Starlink réactivé après {min} min.","msg_sl_enum_unknown":"Champ Starlink {f} : valeur inconnue {n}.","msg_sl_field":"Champ Starlink {f} absent de ce firmware d’antenne : non affiché.","msg_sl_found":"Antenne Starlink trouvée ({how}, via {via}).","msg_sl_fw":"Firmware de l’antenne Starlink {v}.","msg_sl_lost":"L’antenne Starlink ne répond pas.","msg_sl_lost_ok":"L’antenne Starlink répond à nouveau après {min} min.","msg_sl_ob_na":"Ce firmware de l’antenne n’envoie pas la carte du ciel.","msg_sl_ob_nd":"L’antenne n’a pas encore cartographié le ciel.","msg_sl_ob_now":"L’antenne est obstruée en ce moment.","msg_sl_ob_ns":"L’antenne envoie la carte du ciel mais pas les données d’obstruction.","msg_sl_ob_obs":"Des obstacles interrompent la vue du ciel de l’antenne.","msg_sl_ob_ok":"L’antenne ne voit aucun obstacle.","msg_sl_out_actuator":"Connexion Starlink coupée : moteurs en mouvement.","msg_sl_out_actuator_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_out_booting":"Connexion Starlink coupée : démarrage.","msg_sl_out_booting_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_out_cable_test":"Connexion Starlink coupée : test du câble.","msg_sl_out_cable_test_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_out_inhibit_rf":"Connexion Starlink coupée : radio inhibée.","msg_sl_out_inhibit_rf_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_out_no_downlink":"Connexion Starlink coupée : pas de liaison descendante.","msg_sl_out_no_downlink_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_out_no_pings":"Connexion Starlink coupée : aucune réponse du réseau.","msg_sl_out_no_pings_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_out_no_sats":"Connexion Starlink coupée : aucun satellite.","msg_sl_out_no_sats_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_out_no_schedule":"Connexion Starlink coupée : aucun planning satellite.","msg_sl_out_no_schedule_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_out_obstructed":"Connexion Starlink coupée : obstruction.","msg_sl_out_obstructed_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_out_other":"Connexion Starlink coupée : {c}.","msg_sl_out_other_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_out_sky_search":"Connexion Starlink coupée : recherche du ciel.","msg_sl_out_sky_search_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_out_sleeping":"Connexion Starlink coupée : veille (économie d’énergie).","msg_sl_out_sleeping_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_out_stowed":"Connexion Starlink coupée : rangée.","msg_sl_out_stowed_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_out_thermal_shutdown":"Connexion Starlink coupée : surchauffe.","msg_sl_out_thermal_shutdown_ok":"Connexion Starlink rétablie après {min} min.","msg_sl_overage":"Débit Starlink limité : données au-delà du forfait.","msg_sl_overage_ok":"Limite de débit Starlink levée après {min} min.","msg_sl_proto_ko":"Les champs de l’antenne Starlink ne sont pas lisibles ({e}).","msg_sl_proto_ko_ok":"Les champs de l’antenne Starlink sont à nouveau lisibles après {min} min.","msg_sl_proto_res":"Champs de l’antenne Starlink lus (API {v}).","msg_sl_pt_ccw":"Tournez l’antenne de {d}° dans le sens antihoraire.","msg_sl_pt_conv":"L’antenne affine encore son orientation (incertitude {unc}°).","msg_sl_pt_cw":"Tournez l’antenne de {d}° dans le sens horaire.","msg_sl_pt_down":"Abaissez le pointage de l’antenne de {d}°.","msg_sl_pt_flat":"L’antenne est alignée mais trop à plat.","msg_sl_pt_flat2":"L’antenne est alignée mais à plat de façon critique.","msg_sl_pt_move":"L’antenne se déplace avec ses moteurs.","msg_sl_pt_na":"Ce firmware de l’antenne n’envoie pas les données de pointage.","msg_sl_pt_nv":"L’antenne ne connaît pas encore son orientation ({est}).","msg_sl_pt_off":"L’antenne n’est pas alignée.","msg_sl_pt_ok":"L’antenne est alignée.","msg_sl_pt_up":"Relevez le pointage de l’antenne de {d}°.","msg_sl_raw_trunc":"Données brutes coupées à {kib} Kio : l’antenne a envoyé plus que ce que la passerelle affiche.","msg_sl_reboot_soon":"L’antenne Starlink redémarre pour une mise à jour dans {in} min : la connexion coupe quelques minutes.","msg_sl_reboot_soon_ok":"Le redémarrage prévu de l’antenne Starlink est terminé ({min} min).","msg_sl_selftest":"Autotest de l’antenne Starlink échoué ({c}).","msg_sl_selftest_ok":"Autotest de l’antenne Starlink à nouveau réussi après {min} min.","msg_sl_sleep_soon":"L’antenne Starlink se met en veille (économie d’énergie) dans {in} min : la passerelle perd cette connexion.","msg_sl_sleep_soon_ok":"La fenêtre de veille de l’antenne Starlink a commencé ou a été annulée ({min} min).","msg_sl_stowed":"L’antenne Starlink est en position rangée : pas de connexion.","msg_sl_stowed_ok":"L’antenne Starlink a quitté la position rangée après {min} min.","msg_sl_upd_disabled":"Mise à jour de l’antenne Starlink : mises à jour désactivées.","msg_sl_upd_faulted":"Mise à jour de l’antenne Starlink : mise à jour échouée.","msg_sl_upd_fetching":"Mise à jour de l’antenne Starlink : téléchargement.","msg_sl_upd_idle":"Mise à jour de l’antenne Starlink : inactif.","msg_sl_upd_other":"Mise à jour de l’antenne Starlink : {c}.","msg_sl_upd_post_check":"Mise à jour de l’antenne Starlink : vérification après installation.","msg_sl_upd_pre_check":"Mise à jour de l’antenne Starlink : vérification avant installation.","msg_sl_upd_reboot_required":"Mise à jour de l’antenne Starlink : redémarrage requis.","msg_sl_upd_writing":"Mise à jour de l’antenne Starlink : installation.","msg_sys_board_fault":"La carte n’a pas entièrement répondu au démarrage : certaines de ses fonctions peuvent ne pas marcher.","msg_sys_boot":"Appareil démarré : {why} ({rr}).","msg_sys_boot_fault":"L’appareil a redémarré après un défaut : {rr}.","msg_sys_clock_bad":"La date et l’heure ne sont pas valides.","msg_sys_clock_bad_ok":"Date et heure de nouveau valides après {min} min.","msg_sys_devmode":"{on, plural, =0 {Mode développeur désactivé} other {Mode développeur activé}} depuis {ip}.","msg_sys_https_ko":"La connexion sécurisée (HTTPS) n’a pas pu démarrer : l’appareil manque de mémoire. La page continue de fonctionner en http ; l’appareil continue de réessayer de lui-même. Un redémarrage depuis Système peut la rétablir plus tôt.","msg_sys_https_ko_ok":"La connexion sécurisée (HTTPS) est de nouveau active (après {min} min).","msg_sys_pwd_rec_ko":"Le mot de passe installateur n’a PAS été remplacé : l’appareil n’a pas pu enregistrer la récupération. L’ancien mot de passe reste valable ; rouvrez la fenêtre de récupération.","msg_sys_reset_ko":"La dernière réinitialisation n’a pas effacé tous les réglages enregistrés. Répétez la réinitialisation avant de remettre l’appareil.","msg_sys_save_ko":"Un réglage n’a pas pu être écrit dans la mémoire de l’appareil : les modifications faites depuis seront perdues au prochain redémarrage. Téléchargez une sauvegarde et contactez l’assistance si cela se reproduit.","msg_sys_text_refused":"Texte écrit depuis Home Assistant refusé et rétabli. {why}","msg_sys_wiped":"Les réglages enregistrés ont été effacés avant ce démarrage : {how, plural, =1 {réinitialisation du réseau et du mot de passe par le bouton} =2 {réinitialisation d’usine par le bouton} =3 {réinitialisation d’usine depuis la page} =5 {effacement hors des commandes de l’appareil (un outil de programmation ou le système après une panne de la mémoire)} other {ils appartenaient à un autre produit}}. Si personne ne l’a demandé, vérifiez qui a accès à l’appareil et configurez-le à nouveau.","msg_upd_run_left":"{by} a laissé de côté {k} : sa dernière vérification a échoué.","msg_uplink_en":"{if} {on}.","msg_uplink_nolease":"Le Wi-Fi passe en premier, mais n’a pas d’adresse de son routeur : le trafic sort par le câble.","msg_uplink_nolease_ok":"Le Wi-Fi a de nouveau son adresse : le trafic sort par lui (après {min} min).","msg_uplink_path":"Le trafic ne sort pas par {exp} comme le prévoit la priorité, mais par {dev} : {why}.","msg_uplink_path_ko":"Depuis plus d’une vérification, le trafic sort par {dev} au lieu de {exp} : {why}. Vérifie la priorité des connexions et le routeur.","msg_uplink_path_ko_ok":"Le trafic sort de nouveau par la connexion prévue (après {min} min).","msg_uplink_path_ok":"Le trafic sort de nouveau par la connexion prévue (après {min} min).","msg_uplink_prio":"Priorité de connexion : {mode}, d’abord {first}.","msg_uplink_refused":"Changement de priorité refusé : {why}.","mw_con_ap":"le point d’accès de récupération","mw_con_eth":"le câble","mw_con_sta":"le réseau Wi-Fi principal","mw_con_wfb":"le réseau Wi-Fi de secours","mw_dev_none":"aucune interface","mw_e_check":"non confirmé par la relecture","mw_e_dish":"refusé par l’antenne","mw_e_gone":"l’antenne ne la propose plus","mw_e_noans":"aucune réponse","mw_e_parse":"réponse illisible","mw_e_perm":"non pris en charge dans cette version","mw_e_refl":"l’antenne a refusé la demande de schéma","mw_e_unimpl":"demande inconnue de ce firmware de l’antenne","mw_err_confirm":"la nouvelle version n’a pas pu être confirmée","mw_err_dl":"échec du téléchargement","mw_err_dns":"nom du serveur introuvable (DNS)","mw_err_http":"erreur du serveur","mw_err_img":"image non valide","mw_err_manifest":"informations de mise à jour non valides","mw_err_md5":"somme de contrôle incorrecte","mw_err_mem":"mémoire libre insuffisante pour lancer la vérification","mw_err_net":"pas de réseau","mw_err_plat":"l’appareil n’a pas pu vérifier ni démarrer la nouvelle image","mw_err_power":"l’alimentation des vannes ne s’est pas coupée","mw_err_sig":"signature non valide","mw_err_timeout":"le serveur n’a pas répondu à temps","mw_err_tls":"échec de la connexion sécurisée","mw_exp_eth":"le câble","mw_exp_wifi":"le Wi-Fi","mw_f_days":"jours","mw_f_dur":"durée","mw_f_enable":"activé","mw_f_every_n":"intervalle en jours","mw_f_from":"premier jour","mw_f_mode":"mode","mw_f_start":"heure de départ","mw_first_eth":"le câble","mw_first_wifi":"le Wi-Fi","mw_from_ap":"le point d’accès de récupération","mw_from_eth":"le câble","mw_from_wifi":"le Wi-Fi","mw_how_auto":"automatique","mw_how_boot":"bouton BOOT","mw_how_btn":"bouton","mw_how_cli":"console","mw_how_dhcp":"reçue du routeur (DHCP)","mw_how_manual":"adresse définie par l’installateur","mw_how_page":"page des réglages","mw_how_restore":"restauration d’une sauvegarde","mw_how_static":"fixe (statique)","mw_how_wizard":"configuration initiale","mw_if_eth":"le câble","mw_if_wifi":"le Wi-Fi","mw_ip_all":"toutes les adresses","mw_k_defer":"report de 3 jours des mises à jour","mw_k_net.ssid":"le réseau Wi-Fi principal","mw_k_net.wfb":"le réseau Wi-Fi de secours","mw_k_ps":"économie d’énergie","mw_k_rb_hour":"heure de redémarrage pour les mises à jour","mw_k_snow":"mode fonte de la neige","mw_mode_auto":"automatique","mw_mode_manual":"manuelle","mw_on_off":"désactivé","mw_on_on":"activé","mw_role_admin":"installateur","mw_role_user":"utilisateur","mw_rr_brownout":"chute de la tension d’alimentation","mw_rr_deepsleep":"réveil du sommeil","mw_rr_ext":"broche de reset","mw_rr_int_wdt":"watchdog d’interruption","mw_rr_other":"autre cause","mw_rr_panic":"plantage du firmware","mw_rr_poweron":"mise sous tension","mw_rr_sw":"redémarrage logiciel","mw_rr_task_wdt":"watchdog de tâche","mw_rr_wdt":"watchdog","mw_slot_fb":"le réseau Wi-Fi de secours","mw_slot_lan":"le réseau filaire","mw_slot_pri":"le réseau Wi-Fi principal","mw_snow_ALWAYS_OFF":"toujours inactif","mw_snow_ALWAYS_ON":"toujours actif","mw_snow_AUTO":"automatique","mw_src_ha":"Home Assistant","mw_src_s1":"programme 1","mw_src_s2":"programme 2","mw_src_s3":"programme 3","mw_src_web":"à la main, depuis la page","mw_to_ap":"le point d’accès de récupération","mw_to_eth":"le câble","mw_to_wifi":"le Wi-Fi","mw_up_down":"absente","mw_up_up":"active","mw_v_public":"page publique","mw_v_station":"accès station uniquement","mw_via_ap":"le point d’accès de récupération","mw_via_eth":"le câble","mw_via_lan":"le réseau local","mw_via_wifi":"le Wi-Fi","mw_what_ap":"point d’accès","mw_what_hakey":"clé API","mw_what_rain":"pluie","mw_what_wfb":"Wi-Fi de secours","mw_what_wifi":"Wi-Fi","mw_what_wind":"vent","mw_why_accepted":"acceptée par l’installateur","mw_why_ap_stop":"éteint par une commande","mw_why_ap_time":"délai écoulé","mw_why_ap_up":"l’appareil est connecté au réseau","mw_why_ap_user":"demandé par l’utilisateur","mw_why_assoc":"le point d’accès a refusé la connexion. Il a peut-être trop d’appareils connectés ou un filtre d’appareils","mw_why_auth":"le point d’accès n’a pas terminé la connexion. Vérifier le mot de passe ; un signal faible donne la même erreur","mw_why_dev":"outils de développement","mw_why_dhcp":"le routeur n’a pas attribué d’adresse. Vérifier son service DHCP ou définir une adresse fixe","mw_why_factory":"réinitialisation d’usine","mw_why_force":"demandé quand même après l’échec du contrôle de l’ancien réseau principal","mw_why_gw":"le routeur n’a pas répondu à l’adresse de passerelle saisie","mw_why_gw_ko":"le routeur ne répond pas. Vérifier qu’il est allumé ou les réglages d’adresse","mw_why_ha":"redémarrage depuis Home Assistant","mw_why_img":"image non valide","mw_why_io":"ils n’ont pas pu être écrits en mémoire","mw_why_load":"le système ne les a pas acceptés","mw_why_lost":"le point d’accès n’est plus reçu. Vérifier qu’il est allumé et le signal","mw_why_metric":"la route par défaut de l’autre connexion a la métrique la plus basse","mw_why_network":"réglages réseau modifiés","mw_why_no_ap":"réseau introuvable. Vérifier que le point d’accès est allumé et à portée, le nom du réseau et que le réseau est protégé comme configuré","mw_why_no_cfg":"aucun réseau n’est configuré","mw_why_no_ext":"le routeur répond, sa connexion Internet non. Vérifier le routeur ou la ligne du fournisseur","mw_why_no_link":"le câble n’a pas de liaison. Vérifier le câble réseau et le port du switch ou du routeur","mw_why_no_net":"aucun des réseaux configurés n’est joignable","mw_why_nogw":"la connexion prévue n’a pas de route par défaut","mw_why_noroute":"le système n’a aucune route vers Internet","mw_why_offline":"l’appareil n’était pas connecté","mw_why_other":"erreur non classée","mw_why_paired":"adresse fixée","mw_why_portal":"le réseau demande une connexion sur une page web avant de donner accès à Internet","mw_why_power":"mise sous tension","mw_why_prod":"destinée à un autre produit","mw_why_product":"changement de produit","mw_why_req":"redémarrage demandé","mw_why_restore":"restauration d’une sauvegarde","mw_why_rule":"une règle de routage envoie le trafic ailleurs","mw_why_sec":"le réseau a été trouvé, mais sa protection ne correspond pas à celle configurée. Vérifier les réglages de sécurité du point d’accès","mw_why_seen":"nouvelle adresse en attente","mw_why_setup":"fin de la configuration initiale","mw_why_sig":"signature non valide","mw_why_test":"la vérification des nouveaux réglages a échoué","mw_why_unknown":"cause non enregistrée","mw_why_update":"mise à jour du firmware","mw_why_user":"redémarrage demandé par l’utilisateur","mw_why_weak":"le réseau est reçu, mais son signal est trop faible. Rapprocher l’appareil ou le point d’accès","mw_why_wifi":"le réseau Wi-Fi n’a pas été rejoint","next":"Prochain départ","next_day":"Jour suivant","next_week":"Semaine suivante","no_irr":"Pas d’arrosage ce jour-là.","now_run":"Arrosage","ntp":"Serveurs NTP","offline":"Appareil injoignable","ok":"OK","ovl":"Chevauchement","ovl_ban":"{count} zones ouvertes en même temps {from}–{to} : {zones}","pause":"Suspendre les programmes","paused":"Programmes suspendus","pick_date":"Choisir un jour","pick_day":"Choisissez au moins un jour.","pick_zone":"Incluez au moins une zone.","prev_day":"Jour précédent","prev_week":"Semaine précédente","r":"Rapide","rain":"Pluie","rain_attr":"Attribut (facultatif)","rain_badv":"Valeur non numérique (entité ou attribut erroné ?)","rain_ent":"Entité pluie des dernières 24 h (entity_id)","rain_old":"Valeur de plus de 6 h : ignorée","rain_skip":"Saut pour pluie","rain_thr":"Seuil","rainskip":"Départs sautés pour pluie","rainskip_nx":"Prochain départ, zone abritée : {zone}, {when}.","rainskip_sh":"Les zones abritées de la pluie démarrent quand même.","restart_b":"Redémarrer","rtc":"Horloge RTC","rtc_abs":"non détectée","rtc_bad":"présente, heure perdue (pile ?)","rtc_ok":"présente, heure valide","s":"Système","saved":"Enregistré","sec":"Sécurité","seq_hdr":"Zones en séquence","signal":"Signal","silence":"Couper l’alarme","slot":"Créneau","st":"État","start":"Départ","sunrise":"Lever du soleil","sunset":"Coucher du soleil","time":"Date et heure","tls_crt":"Empreinte du certificat (SHA-256)","tls_note":"Le certificat est créé par l’appareil lui-même, les navigateurs affichent donc un avertissement la première fois. Avant de l’accepter, vérifiez que l’empreinte affichée par le navigateur correspond à celle-ci.","tls_spki":"Empreinte de la clé (SHA-256)","today":"aujourd’hui","turn_off_slot":"Désactiver le créneau {slot}","tz":"Fuseau horaire","un_i":"Impériales","un_m":"Métriques","uni":"En séquence rapide","units":"Unités","up":"Monter","uptime":"En marche depuis","vp":"Alimentation des vannes","vp_off":"Coupée","vp_on":"Présente","w_dir":"Direction","w_gust":"Rafale","w_spd":"Vitesse","w_thr_g":"Seuil rafale","w_thr_u":"Seuil moyenne (10 min)","wd_e":"E","wd_n":"N","wd_ne":"NE","wd_nw":"NO","wd_s":"S","wd_se":"SE","wd_sw":"SO","wd_w":"O","wfb_chip":"Wi-Fi de secours","wifi":"Wi-Fi","wind_h":"Vent","wind_ign":"Ignorer le vent","wind_ignd":"Vent ignoré jusqu’à la fin de ce cycle","wind_nosrc":"Aucune source météo : choisissez-la dans la carte Météo","wind_over_nx":"Vent au-dessus du seuil : les prochains départs programmés attendent qu’il faiblisse.","wp":"Pause vent","wp_res":"Reprise prévue à {time} (dans {dur}), après 10 min sous les seuils","wp_skip":"Si le vent reste fort, le reste du cycle est sauté à {time}, à la fin de la fenêtre","wp_win":"fenêtre jusqu’à {time}","wp_zs":"En pause : {list}","ws_now":"Heure du téléphone","ww":"En attente que le vent faiblisse","ww_zs":"En attente : {list}","wx":"Météo","wx_24":"24 h","wx_7":"7 jours","wx_c":"Coefficients","wx_c_off":"Adaptation des durées désactivée : aucun coefficient calculé. Activez-la dans Système → Météo.","wx_g":"Graphiques","wx_s":"Capteurs","wxp_0":"Accès à la station uniquement","wxp_0h":"Sans connexion, seule la page de connexion est affichée.","wxp_nosrc":"Aucune source météo définie : la page publique n’est pas encore affichée.","x_all_zones":"Toutes les zones","x_bad_ent":"ID d’entité comme sensor.rain_today","x_close_q":"Fermer toutes les vannes ?","x_closed":"Fermée","x_d":"j","x_device":"Appareil","x_diag":"Diagnostic","x_down":"Descendre","x_eco_none":"Tous les champs du dernier envoi figurent déjà dans Capteurs","x_eco_pair":"Appairage","x_end":"fin","x_ev_all":"Tout afficher","x_ev_end":"{zone} : terminée","x_ev_less":"Afficher moins","x_ev_none":"Aucun événement ces 48 dernières heures","x_ev_run":"{zone} : démarrée, {min} min","x_ev_set1":"Créneau {slots} écrit sur {count, plural, one {# zone} other {# zones}}","x_ev_setn":"Créneaux {slots} écrits sur {count, plural, one {# zone} other {# zones}}","x_feed_stale":"La station météo ne se met pas à jour","x_feed_unpaired":"Station météo non associée","x_full_day":"Journée entière","x_fwm":"Mises à jour du firmware","x_fwsrc":"Source des mises à jour","x_irrigation":"Arrosage","x_log":"Événements","x_man_open":"Ouverture manuelle","x_no":"Non","x_no_dev":"Aucun appareil Irry trouvé dans Home Assistant.","x_no_svc":"Actions Irry introuvables : mettez à jour le firmware de l'appareil, puis rechargez l'intégration ESPHome","x_open":"Ouverte","x_ovl_pos":"{count, plural, one {# chevauchement possible} other {# chevauchements possibles}} (durées programmées)","x_ovl_poss":"Chevauchement possible","x_ovl_sum":"{count, plural, one {# chevauchement} other {# chevauchements}}, jusqu’à {max} zones à la fois","x_ovl_today":"{count} avec les durées du jour","x_planned":"Programmé","x_position":"Position utilisée","x_pressure":"Pression","x_problems":"Problèmes","x_pt":"Culture","x_rain_daily":"Pluie journalière","x_rain_day":"pluie {rain} {u}","x_rain_unit":"l’unité de la valeur n’est pas mm : valeur ignorée","x_restart_q":"Redémarrer l'appareil ?","x_saving":"Enregistrement…","x_sec_ev":"Dernier événement de sécurité","x_sec_for":"{ip} pendant {d}","x_sec_list":"Bloqués jusqu’à","x_sec_lock":"Blocage des connexions","x_sec_until":"{ip} jusqu’à {t}","x_station":"Station","x_sun":"Soleil","x_tab_now":"Actuel","x_tail":"Suite de la veille","x_today_est":"≈ {min} min aujourd’hui","x_tsrc":"Source de l'heure","x_tvalid":"Heure valide","x_un_auto":"Automatiques (fuseau horaire)","x_unav":"Indisponible","x_wd_collecting":"Collecte des données météo en cours","x_wd_ene":"ENE","x_wd_ese":"ESE","x_wd_fallback":"Données météo partielles : valeurs de secours utilisées","x_wd_missing":"Données météo manquantes","x_wd_nne":"NNE","x_wd_nnw":"NNO","x_wd_sse":"SSE","x_wd_ssw":"SSO","x_wd_wnw":"ONO","x_wd_wsw":"OSO","x_wdata":"Données météo","x_why_hist":"appui long pour l’historique","x_why_noalarm":"Aucune alarme en cours","x_why_nozone":"Aucune zone ouverte","x_wifi_fb":"Connecté au Wi-Fi de secours","x_wifi_pri":"Principal","x_wind_over":"Vent au-dessus du seuil","x_wind_res":"Reprise après le vent","x_wsrc":"Source météo","x_yes":"Oui","x_zf":"Facteur de la zone","x_zname":"Nom de la zone","x_zone_n":"Zone {n}","x_zoom":"Heures d’arrosage seules","z_off":"Aucun programme","zones":"Zones"},"es":{"acc_admin":"Instalador","acc_user":"Usuario","active":"Activo","all":"Todas","allok":"Todo en orden","applied":"Franja {slot} escrita en {count, plural, one {# zona} other {# zonas}}","apply":"Aplicar a la franja {slot}","aux_def":"Aux","aux_m":"Modo Aux","aux_m_last":"Al arrancar: último estado","aux_m_off":"Al arrancar: siempre OFF","aux_m_on":"Al arrancar: siempre ON","aux_m_sync":"Sincronizado con las zonas","aux_name":"Nombre Aux","aux_tof":"Retardo de apagado (s)","aux_ton":"Retardo de encendido (s)","buz":"Alarma sonora","buz_from":"Silencio desde","buz_h":"Con una alarma activa (por ejemplo hora no válida) el zumbador emite 3 pitidos cortos cada 30 s; también pita cuando una válvula se abre o se cierra. Silenciar, o una pulsación corta del botón BOOT, lo detiene hasta que la alarma desaparece. Con la hora no válida la franja de silencio no se aplica.","buz_off":"Apagada","buz_on":"Encendida","buz_q":"Franja de silencio","buz_to":"Hasta","cfg":"Configuración","ch_ha_lost":"Home Assistant no conectado","ch_net_lost":"Wi-Fi no conectado","ch_rain_bad":"Lluvia: {why}","ch_time_bad":"Hora no válida","ch_trial":"Prueba de red en curso","ch_wind_old":"Viento: datos ausentes o antiguos, se riega","close_all":"Cerrar todas","day_list":"Lista del día","days":"Días","days_u":"días","dm_even":"Pares","dm_every":"Cada N","dm_odd":"Impares","dm_week":"Semana","dur":"Duración","dur_zone":"Duración por zona","e_adminpwd":"Contraseña de instalador incorrecta","e_alt":"Altitud entre {lim_alt_lo} y {lim_alt_hi} m","e_appwd":"La contraseña del punto de acceso debe tener de {lim_appw_lo} a {lim_appw_hi} caracteres","e_auth":"Sesión caducada: inicia sesión de nuevo","e_aux":"Comando Aux no válido","e_aux_ota":"Actualización de firmware en curso: Aux no se puede accionar ahora","e_aux_sync":"Aux sigue a las válvulas (modo Sync)","e_aux_zone":"Aux no disponible: R8 es una zona","e_auxdly":"Retardos Aux: encendido de {lim_aux_on_lo} a {lim_aux_on_hi} s, apagado de {lim_aux_off_lo} a {lim_aux_off_hi} s","e_auxlabel":"Nombre de Aux demasiado largo: como máximo {lim_lbl} bytes (letras acentuadas y emoji ocupan más de uno)","e_auxmode":"Modo Aux no válido","e_bad_request":"Solicitud no válida","e_badlogin":"Usuario o contraseña incorrectos","e_bk_busy":"Hay otra operación en curso: inténtalo de nuevo en un momento","e_bk_crypt":"Ha fallado el cifrado de la copia de seguridad en el dispositivo: vuelve a intentarlo y, si se repite, reinicia el dispositivo","e_bk_expired":"La copia ya no está disponible: créala de nuevo","e_bk_factory":"No disponible antes de la primera configuración","e_bk_file":"No es un archivo de copia válido","e_bk_nofile":"No hay ninguna copia en espera: cárgala de nuevo","e_bk_pending":"Actualización de firmware en curso o en verificación: inténtalo más tarde","e_bk_prod":"La copia pertenece a otro producto","e_bk_pwd":"Contraseña incorrecta o archivo dañado: no se ha cambiado nada","e_bk_pwd_len":"La contraseña debe tener de {min} a {max} caracteres","e_bk_pwfmt":"La copia contiene contraseñas en un formato que este firmware no acepta: no se ha cambiado nada","e_bk_ram":"Memoria libre insuficiente: reinicia el dispositivo y vuelve a intentarlo","e_bk_size":"Archivo demasiado grande: no es una copia","e_bk_val":"Valor no válido en la copia ({it}): no se ha cambiado nada","e_bk_valves":"Hay válvulas abiertas: ciérralas primero","e_bk_var":"La copia procede de otro modelo de placa: no se ha cambiado nada","e_bk_ver":"Formato de copia no admitido por este firmware","e_buzzer":"Ajuste del sonido de alarma no válido (con franja de silencio, inicio y fin deben ser distintos)","e_clock":"Hora del teléfono no válida","e_clock_valid":"La hora ya es válida (sincronizada desde la red)","e_confirm":"Escribe FACTORY para confirmar","e_csrf":"Solicitud rechazada: recarga la página","e_cur_req":"Introduce la contraseña actual","e_curpwd":"Contraseña actual incorrecta","e_days":"Días no válidos","e_dns1":"DNS 1 no válido","e_dns2":"DNS 2 no válido","e_dur":"Duración no válida","e_eco_nocand":"No hay ninguna dirección nueva de la pasarela que aceptar","e_eco_nodump":"No se ha recibido nada de una pasarela Ecowitt desde el último reinicio","e_ent":"Entidad no válida (p. ej. sensor.rain_24h)","e_etr":"Referencia entre {lim_etr_lo} y {lim_etr_hi} mm","e_factory":"Dispositivo en primera configuración: completa primero la configuración","e_from":"Primer día de “cada N días” no válido","e_fw_busy":"Hay otra operación en curso: inténtalo de nuevo en un momento","e_fw_debug_auto":"Una compilación de desarrollador no instala actualizaciones automáticamente: elige Notificar o Apagado","e_fw_force":"Esta versión debe confirmarse en la app","e_fw_img":"Actualización rechazada: esta imagen no es para este dispositivo","e_fw_key":"Actualización rechazada: la firma no corresponde a la clave de este dispositivo (imagen firmada con otra clave, por ejemplo una compilación de prueba, o modificada después de firmarla)","e_fw_mem":"No hay suficiente memoria libre ahora: inténtalo dentro de un minuto","e_fw_min":"Actualización rechazada: este producto no acepta un archivo de una versión anterior a la {min}","e_fw_none":"No hay actualizaciones disponibles: comprueba de nuevo","e_fw_off":"La actualización desde internet está apagada","e_fw_old":"Actualización rechazada: el archivo no tiene una versión de firmware legible","e_fw_rejected":"Esta versión fue descartada","e_fw_sig":"Actualización rechazada: el bloque de firma está mal formado (archivo dañado)","e_fw_timeout":"Actualización no verificada a tiempo (dispositivo ocupado): cárgala de nuevo","e_fw_unsigned":"Actualización rechazada: imagen sin firmar. Las versiones de producción solo aceptan firmware firmado por el fabricante; un firmware propio se instala por USB.","e_fw_window":"Ahora no: válvulas abiertas, un programa en los próximos 10 minutos o una pausa por viento","e_fw_write":"Actualización fallida al escribir: el dispositivo conserva el firmware actual","e_generic":"Error: {err}","e_gw":"Puerta de enlace no válida","e_gw_subnet":"La puerta de enlace no está en la misma subred","e_https_down":"La conexión segura (HTTPS) no está activa: ahora no se pueden enviar contraseñas. Inténtalo de nuevo en un minuto; si continúa, reinicia el dispositivo","e_https_required":"Este cambio requiere la conexión segura: abre la página con https","e_ip":"Dirección IP no válida","e_ip_gw":"La IP y la puerta de enlace coinciden","e_ip_host":"IP no utilizable en esta subred","e_label":"Nombre de zona demasiado largo: como máximo {lim_lbl} bytes (letras acentuadas y emoji ocupan más de uno)","e_label_req":"Introduce un nombre","e_lang":"Idioma no admitido","e_lat":"Latitud entre {lim_lat_lo} y {lim_lat_hi}","e_limit":"Programa rechazado: más de 3 zonas abiertas a la vez","e_limit_at":"Programa rechazado: {count} zonas abiertas a la vez (máx. 3) · {when} {from}–{to} · {zones}","e_locked":"Demasiadas contraseñas incorrectas desde esta dirección: inténtalo de nuevo en {t}.","e_log_io":"No se pudo leer el registro de la memoria del dispositivo: inténtalo de nuevo; si sigue fallando, reinicia el dispositivo","e_lon":"Longitud entre {lim_lon_lo} y {lim_lon_hi}","e_lost":"Esta página perdió el dispositivo: recárgala. Si el navegador vuelve a pedir que aceptes el certificado, acéptalo; si la página no se abre, comprueba que el dispositivo esté encendido","e_manmax":"Riego manual máximo: de {lim_man_lo} a {lim_man_hi} minutos","e_mask":"Máscara de subred no válida","e_mem":"Memoria del dispositivo insuficiente: inténtalo de nuevo en un momento","e_met":"Ajustes meteorológicos no válidos","e_meth":"Método de riego no válido","e_mode":"Modo de repetición no válido","e_n":"Intervalo “cada N días” no válido","e_name":"Nombre del dispositivo: como máximo {lim_name} bytes (letras acentuadas y emoji ocupan más de uno), sin caracteres de control","e_net":"El dispositivo no responde: comprueba la conexión y vuelve a intentarlo","e_no_clock":"Cada N días necesita una fecha de inicio: el reloj del dispositivo no está ajustado","e_no_day":"Elige al menos un día de la semana","e_no_wfb":"No hay ninguna red de reserva guardada","e_no_zone":"Elige al menos una zona","e_nodata":"Aún no hay un día completo de datos: inténtalo mañana.","e_not_factory":"Configuración ya completada: recarga la página","e_notrial":"No confirmada: la prueba de red ha terminado, consulta su resultado.","e_nowind":"No hay pausa por viento en curso","e_ntf_seq":"Mensaje desconocido","e_ntf_wait":"Se acaba de enviar una prueba: espera unos segundos","e_ntp":"Servidor NTP no válido","e_off":"Lista de franjas que apagar no válida","e_on":"Valor no válido para la radio Wi-Fi: encendida o apagada","e_open_limit":"Ya hay 3 zonas abiertas: cierra una antes","e_ota_busy":"Ahora no es posible: actualización en curso o nuevo firmware aún en verificación","e_ota_factory":"Actualización no disponible antes de la configuración inicial","e_ota_pv":"Actualización de firmware en curso o en verificación: las válvulas aún no se pueden abrir","e_par_mid":"Con días pares o impares la secuencia debe terminar antes de medianoche: empieza antes o acórtala.","e_pause":"Valor de suspensión no válido: 0 o 1","e_pfx":"Prefijo no válido (p. ej. sensor.gw2000a)","e_plan_busy":"El dispositivo está ocupado: el cambio no se guardó, inténtalo en un momento","e_pri_open":"La red principal no tiene contraseña: una red abierta no puede ser la de reserva","e_prio":"Prioridad no válida: elige automática, o manual con la vía que va primero","e_pwd":"La contraseña debe tener de {lim_pw_lo} a {lim_pw_hi} caracteres","e_pwd2":"Las contraseñas no coinciden","e_pwd_common":"Esta contraseña está entre las más comunes: elige otra","e_pwd_ctx":"La contraseña no debe contener el nombre del producto ni del dispositivo","e_r8":"Modo R8 no válido","e_rate":"Demasiados intentos: espera un momento e inténtalo de nuevo.","e_role":"Solo para el instalador","e_rtc":"Reloj RTC no detectado: Sin red no disponible","e_rtcsim":"Modo RTC no válido","e_seq":"Secuencia de zonas no válida","e_sl_addr":"Dirección de antena no válida: una dirección IPv4, o vacía para automático","e_sl_key":"Ajuste Starlink desconocido","e_sl_val":"Valor fuera de rango para este ajuste Starlink","e_slot":"Programa no válido","e_slot_item":"Elemento de programa no válido","e_solo":"No disponible en Sin red","e_srv_busy":"El dispositivo está ocupado con otra solicitud: inténtalo de nuevo en un momento","e_ssid":"Introduce el nombre de la red","e_sta_key":"La contraseña de la red en uso no se puede volver a leer, así que una prueba fallida no podría volver a ella: no se ha cambiado nada.","e_start":"Hora de inicio no válida","e_step":"Paso de la configuración no reconocido: recarga la página","e_thr":"Umbral no válido ({lim_thr_lo}–{lim_thr_hi})","e_timeout":"La solicitud ha caducado: inténtalo de nuevo","e_tls_none":"Certificado aún no listo","e_too_big":"Solicitud demasiado grande","e_trial":"Prueba de red en curso","e_tz":"Zona horaria no válida","e_units":"Sistema de unidades no válido","e_upd_id":"Componente desconocido: recarga la página","e_upd_nocfm":"Nada que confirmar: recarga la página","e_upd_pol":"Modo no disponible en esta compilación","e_utf8":"Texto con codificación de caracteres no válida (no UTF-8): no guardado","e_wfb_pwd":"Contraseña de la red de respaldo: de {lim_wpw_lo} a {lim_wpw_hi} caracteres","e_wfb_same":"La red de respaldo debe ser distinta de la red principal","e_wind":"Umbral fuera de rango (0 = apagado)","e_window_closed":"El tiempo para configurar el gateway ha terminado: reinicia el gateway o desconecta y vuelve a conectar el cable de red 3 veces seguidas, sin esperar más de 20 segundos entre un paso y el siguiente, y vuelve a intentarlo.","e_wpwd":"La contraseña Wi-Fi debe tener de {lim_wpw_lo} a {lim_wpw_hi} caracteres (vacía para redes abiertas)","e_wxp":"Elige la opción de la página meteorológica","e_wzone":"Zona Wi-Fi no presente en la lista del dispositivo","e_zone":"Zona no válida","empty":"Franja vacía","es_bgt":"Temperatura de globo","es_calc":"calculado","es_cap":"Condensador","es_co2":"CO₂","es_co2d":"CO₂ media 24 h","es_co2i":"CO₂ consola","es_co2id":"CO₂ consola media 24 h","es_cons":"Consola","es_depth":"Nivel de agua","es_dp":"Punto de rocío","es_g_air":"Calidad del aire","es_g_bat":"Baterías","es_g_ch":"Canales adicionales","es_g_in":"Interior (pasarela)","es_g_oth":"Otros sensores","es_g_out":"Exterior","es_g_rain":"Lluvia","es_g_soil":"Suelo y hojas","es_g_unk":"Otros campos","es_g_wind":"Viento","es_in_h":"Medidos por el sensor propio de la pasarela, en interior: solo informativos, nunca usados para el ajuste meteorológico.","es_leak":"Fuga de agua","es_leak_n":"seco","es_leak_y":"¡fuga!","es_ltd":"Distancia del rayo","es_ltn":"Rayos detectados","es_ltt":"Último rayo","es_lux":"Iluminancia","es_lw":"Humedad foliar","es_no":"no","es_pm":"Partículas","es_pm25":"PM2.5","es_pm25d":"PM2.5 media 24 h","es_pmd":"Partículas media 24 h","es_r1":"Última hora","es_rd":"Hoy","es_re":"Evento","es_rm":"Mes","es_rnow":"Llueve ahora","es_rr":"Intensidad","es_rt":"Total","es_rw":"Semana","es_ry":"Año","es_sec":"Conductividad del suelo","es_sm":"Humedad del suelo","es_st":"Temperatura del suelo","es_tf":"Sensación térmica","es_uv":"Índice UV","es_vpd":"Déficit de presión de vapor","es_wbgt":"WBGT","es_wc":"Sensación por viento","es_wd10":"Dirección media 10 min","es_wg":"Ráfaga","es_wgx":"Ráfaga máxima de hoy","es_ws10":"Velocidad media 10 min","es_yes":"sí","every_n":"Cada","find":"Localizar dispositivo","find_ok":"LED y zumbador activos durante 10 s","from":"A partir del","fw":"Firmware","fw_cur":"Versión instalada","fw_err":"Error en la actualización: {err}","fwm_auto":"Automático","fwm_ntf":"Solo avisar","fwm_off":"Apagado","fwn":"Actualización desde internet","fwn_av":"Versión {ver} disponible","fwn_avm":"Versión {ver} disponible (solo instalación manual)","fwn_check":"Buscar actualizaciones","fwn_chk":"Comprobando…","fwn_go":"Instalar {ver}","fwn_inst":"Instalando…","fwn_last":"Última comprobación","fwn_notes":"Notas de la versión","fwn_off":"Actualización desde internet apagada: no se comprueba nada.","fwn_ok":"Actualizado","fwn_rej_rb":"Versión {ver} disponible, descartada tras una actualización fallida","fwn_ver":"Actualización en verificación: espera alrededor de un minuto.","g":"Día","h":"h","h_man":"a mano (app web, HA)","h_met":"tiempo","h_none":"Sin registros para este día.","h_o10":"omitida: zonas llenas","h_o11":"cerrada: viento","h_o12":"saltada: viento","h_o13":"cerrada: en pausa","h_o14":"omitida: salto del reloj","h_o2":"detenida a mano","h_o3":"cerrada: lluvia","h_o4":"Cerrar todas","h_o5":"límite manual","h_o6":"actualización de firmware","h_o7":"interrumpida: reinicio o corte","h_o8":"omitida: lluvia","h_o9":"omitida: en pausa","h_part":"Historial parcial: el día estaba lleno, se sobrescribieron los primeros registros.","h_real":"regado de verdad","h_res":"reanudada","h_web":"app web","in_prog":"en curso","ip":"Dirección IP","lk_bans":"Direcciones bloqueadas","lk_e_cert_regen":"Certificado regenerado","lk_e_fail":"Contraseña incorrecta","lk_e_lock":"Bloqueada","lk_e_logout":"Cierre de sesión","lk_e_ok":"Acceso","lk_e_pwd_change":"Contraseña cambiada","lk_e_refused":"Rechazada durante el bloqueo","lk_e_unlock":"Desbloqueada","lk_fails":"Contraseñas incorrectas desde el arranque","lk_nob":"Ninguna dirección bloqueada","lk_noev":"Aún no hay eventos","lk_t":"Intentos de acceso","loading":"Cargando…","m_alt":"Altitud","m_batt":"Batería del conjunto de sensores","m_batt_low":"baja","m_batt_ok":"ok","m_cal":"Calibrar","m_data":"Datos","m_days":"{count} días","m_eco":"Ecowitt","m_eco_none":"No vinculada","m_eco_rx":"Último envío","m_et0y":"ET0 de ayer","m_etr":"ET0 de referencia (100 %)","m_etr_h":"Evapotranspiración diaria con la que las duraciones programadas son correctas: {ref} es un día típico de verano. Calibrar la obtiene de los últimos días, para que las duraciones de hoy sigan siendo las programadas.","m_f":"Factor del césped de referencia","m_fao":"Completa","m_ha":"Home Assistant","m_harg":"Sencilla","m_hist":"Últimos días","m_lat":"Latitud","m_lon":"Longitud","m_meth":"Adaptación de las duraciones","m_none":"Ninguna","m_o_d":"predeterminada","m_o_h":"Home Assistant","m_o_m":"manual","m_o_p":"presión de la estación","m_o_t":"zona horaria","m_off":"Desactivada","m_pa":"Presión absoluta","m_pfx":"Prefijo de la estación meteorológica (Home Assistant)","m_pr":"Presión relativa","m_psl":"Presión a nivel del mar","m_pt_beds":"Parterres, flores, arbustos, setos","m_pt_cool":"Césped de clima templado","m_pt_dry":"Mediterráneas, bajo consumo","m_pt_none":"No adaptar","m_pt_tree":"Árboles, frutales","m_pt_veg":"Huerto","m_pt_warm":"Césped de clima cálido","m_q_fb":"estimados: {list}","m_q_missing":"datos insuficientes: duraciones sin cambios","m_r24":"Lluvia últimas 24 h","m_rain_eco":"La pausa por lluvia usa la pasarela Ecowitt (tarjeta Tiempo).","m_res":"Hoy","m_rh":"Humedad","m_rs":"Radiación solar","m_sh":"Resguardada de la lluvia","m_t":"Temperatura","m_u":"Viento","m_wx":"Resguardada del viento","min":"min","mixed":"Modificado por zona","mmax":"Riego manual máximo","moon":"Luna","moon_0":"Luna nueva","moon_1":"Luna creciente","moon_2":"Cuarto creciente","moon_3":"Gibosa creciente","moon_4":"Luna llena","moon_5":"Gibosa menguante","moon_6":"Cuarto menguante","moon_7":"Luna menguante","moon_il":"Iluminación lunar","msg_bk_giveup":"No se pudo completar la restauración: revisa la configuración.","msg_bk_made":"Copia de seguridad creada.","msg_bk_omit":"Copia creada sin {it}: no se pudo leer su contraseña. Una restauración conserva la del dispositivo.","msg_bk_part":"Restauración interrumpida: solo se escribió parte de la configuración. Repite la restauración.","msg_bk_refused":"Restauración rechazada, no se cambió nada: {it}.","msg_bk_restored":"Copia de seguridad restaurada.","msg_bk_skip":"Restauración: {n, plural, one {# valor no restaurado} other {# valores no restaurados}} ({sec}).","msg_eco_batt":"Un sensor de la estación meteorológica indica batería baja.","msg_eco_batt_ok":"Baterías de la estación meteorológica correctas de nuevo tras {min} min.","msg_eco_ip":"Dirección de la pasarela meteorológica {ip}: {why}.","msg_fw_available":"La versión de firmware {v} está disponible.","msg_fw_check_error":"No se pudo leer el canal de actualizaciones: {err}.","msg_fw_check_refused":"Comprobación de firmware desde Home Assistant rechazada. {why}","msg_fw_error":"La actualización de firmware falló: {err}.","msg_fw_install_refused":"Instalación de firmware rechazada. {why}","msg_fw_installed":"Versión de firmware {v} instalada.","msg_fw_mode_refused":"Modo de actualización de firmware desde Home Assistant rechazado. {why}","msg_fw_refused":"Carga de firmware desde {ip} rechazada. {e}","msg_fw_rejected":"Versión de firmware {v} descartada: {why}.","msg_fw_rollback":"La versión de firmware {v} no arrancó: el dispositivo volvió a la versión anterior.","msg_fw_unpublished":"El canal de actualizaciones aún no publica nada para este dispositivo.","msg_fw_unsigned":"Firmware sin firmar aceptado desde {ip} (modo desarrollador).","msg_ha_buzzer_refused":"Ajuste del sonido de alarma desde Home Assistant rechazado. {why}","msg_ha_calib_refused":"Calibración desde Home Assistant rechazada. {why}","msg_ha_etr_refused":"ET0 de referencia desde Home Assistant rechazada. {why}","msg_ha_lost":"Home Assistant está desconectado.","msg_ha_lost_ok":"Home Assistant conectado de nuevo tras {min} min.","msg_http_busy":"Puerto {port}: {n} solicitudes respondidas con “dispositivo ocupado” mientras el otro puerto atendía una solicitud larga (como la carga de una actualización).","msg_irr_aux_refused":"Orden Aux rechazada. {why}","msg_irr_close_all":"Zona {z} cerrada por “Cerrar todo” tras {min} min.","msg_irr_daily":"Ayer: {runs, plural, one {# riego} other {# riegos}}, {min} min, {skips} omitidos.","msg_irr_interrupted":"Zona {z} interrumpida tras {min} min: el dispositivo se reinició mientras estaba abierta.","msg_irr_limit_closed":"Zona {z} cerrada tras {min} min: límite de la apertura manual alcanzado.","msg_irr_manual_full":"Zona {z} no abierta: demasiadas zonas ya abiertas.","msg_irr_never_runs":"Zona {z}, programa {s}: está habilitado pero nunca puede empezar. {why}","msg_irr_never_runs_ok":"Todos los programas habilitados pueden empezar de nuevo (tras {min} min).","msg_irr_ota_closed":"Zona {z} cerrada tras {min} min: actualización de firmware.","msg_irr_overlap":"Los programas abren a la vez más zonas de las permitidas: algunos inicios esperarán o se omitirán.","msg_irr_overlap_ok":"Los programas ya no abren demasiadas zonas a la vez (tras {min} min).","msg_irr_pause_closed":"Zona {z} cerrada tras {min} min: programas en pausa.","msg_irr_rain_closed":"Zona {z} cerrada tras {min} min: lluvia por encima del umbral.","msg_irr_rapid_ok":"Configuración rápida aplicada al programa {s}: {n, plural, one {# zona} other {# zonas}}.","msg_irr_rapid_refused":"Configuración rápida del programa {s} rechazada. {why}","msg_irr_set_slot":"Zona {z}, programa {s} ajustado.","msg_irr_set_slot_refused":"Zona {z}, programa {s} rechazado. {why}","msg_irr_skip_full":"Zona {z}, programa {s} omitido: demasiadas zonas ya abiertas.","msg_irr_skip_jump":"Zona {z}, programa {s} omitido: el reloj saltó su hora de inicio.","msg_irr_skip_pause":"Zona {z}, programa {s} omitido: programas en pausa.","msg_irr_skip_rain":"Zona {z}, programa {s} omitido: lluvia por encima del umbral.","msg_irr_skip_wind":"Zona {z}, programa {s} omitido: viento por encima del umbral.","msg_irr_slot_refused":"Zona {z}, programa {s}: cambio de “{f}” rechazado. {why}","msg_irr_wait_line":"Zona {z}, programa {s} en espera: empieza cuando otra zona se cierre.","msg_irr_wind_closed":"Zona {z} cerrada tras {min} min: viento por encima del umbral.","msg_irr_wind_ignore_refused":"Ignorar viento desde Home Assistant rechazado. {why}","msg_irr_zone_done":"Zona {z} terminada tras {min} min.","msg_irr_zone_open":"Zona {z} abierta ({src}).","msg_irr_zone_refused":"Zona {z} no abierta. {why}","msg_irr_zone_stop":"Zona {z} cerrada a mano tras {min} min.","msg_log_cleared":"Registro vaciado por el instalador: los mensajes anteriores se han borrado.","msg_log_dropped":"{n} mensajes no se pudieron guardar en el registro: el historial tiene un hueco aquí.","msg_log_fmt":"Se encontró un registro en un formato anterior (versión {v}) y se apartó: los mensajes anteriores no se muestran.","msg_log_no_part":"Este dispositivo no tiene espacio para el registro en su memoria: los mensajes se pierden en cada reinicio. Reinstala el firmware por cable para solucionarlo.","msg_met_method_invalid":"Método de riego escrito desde Home Assistant rechazado: no válido.","msg_met_over":"Umbral superado: {what}.","msg_met_prefix_invalid":"Prefijo meteorológico escrito desde Home Assistant rechazado. {why}","msg_met_rain_bad":"El valor de lluvia no es utilizable: se ignora la omisión por lluvia.","msg_met_rain_bad_ok":"Valor de lluvia utilizable de nuevo tras {min} min.","msg_met_rain_invalid":"Entidad de lluvia escrita desde Home Assistant rechazada. {why}","msg_met_rain_old":"Dato de lluvia ausente o demasiado antiguo: se ignora la omisión por lluvia.","msg_met_rain_old_ok":"Dato de lluvia recuperado tras {min} min.","msg_met_rain_unit":"La fuente de lluvia tiene una unidad no aceptada: el valor se ignora.","msg_met_rain_unit_ok":"Unidad de lluvia aceptada de nuevo tras {min} min.","msg_met_wind_old":"Dato de viento ausente o demasiado antiguo: se ignora la pausa por viento.","msg_met_wind_old_ok":"Dato de viento recuperado tras {min} min.","msg_met_wxp_changed":"Acceso a la página meteorológica cambiado ({how}): {v}.","msg_net_addr_ko":"{if}: conectado, pero sin dirección: {why}.","msg_net_addr_ko_ok":"{if}: dirección recibida tras {min} min.","msg_net_addr_lease":"El router ha dado al dispositivo una nueva dirección: {old} → {new}. Las páginas abiertas en {old} deben pasar a {new} o al nombre del dispositivo.","msg_net_ap_off":"Hotspot de recuperación cerrado: {why}.","msg_net_ap_on":"Punto de acceso de recuperación encendido: se llega al dispositivo conectándose a su propia red Wi-Fi.","msg_net_ap_on_ok":"Punto de acceso de recuperación apagado tras {min} min.","msg_net_ap_why":"Hotspot de recuperación abierto: {why}.","msg_net_back":"De nuevo por {to}.","msg_net_back_ko":"Vuelta desde la red de reserva rechazada: {why}. El dispositivo sigue en la de reserva.","msg_net_back_ok":"De vuelta en la red Wi-Fi principal desde la de reserva.","msg_net_eth_lost":"Cable: sin enlace. Comprueba el cable de red y el puerto del switch o del router.","msg_net_eth_lost_ok":"Cable: enlace recuperado tras {min} min.","msg_net_failover":"Internet pasa ahora por {to} en lugar de por {from}.","msg_net_fallback":"Red Wi-Fi principal no accesible: el dispositivo usa ahora la red Wi-Fi de reserva. Comprueba el punto de acceso de la red principal.","msg_net_fallback_ok":"De nuevo en la red Wi-Fi principal tras {min} min en la de reserva.","msg_net_inet_lost":"Internet no accesible por {via}: {why}.","msg_net_inet_lost_ok":"Internet accesible de nuevo por {via} tras {min} min.","msg_net_link":"{if}: enlace {up}.","msg_net_lost":"Sin conexión de red: ninguna interfaz del dispositivo está conectada. Comprueba que el router esté encendido y que el cable o la señal Wi-Fi lleguen al dispositivo.","msg_net_lost_ok":"Conexión de red recuperada tras {min} min.","msg_net_profile_ko":"La configuración para {con} no se guardó: {why}. Sigue en uso la anterior.","msg_net_swap":"Redes Wi-Fi principal y de reserva intercambiadas.","msg_net_swap_fix":"Un intercambio de las redes Wi-Fi interrumpido por un reinicio se completó al arrancar.","msg_net_swap_save_ko":"No se pudo guardar el intercambio: no cambió nada.","msg_net_swap_untried":"Redes Wi-Fi principal y de reserva intercambiadas sin prueba: {why}.","msg_net_trial_cancel":"Cambio de red cancelado: vuelve a usarse la configuración anterior.","msg_net_trial_inet":"La nueva configuración de red se conecta a la red local, pero Internet no es accesible con ella. Comprueba las direcciones de la puerta de enlace y del DNS.","msg_net_trial_ko":"La nueva configuración de red no se conectó: {why}. Vuelve a usarse la anterior.","msg_net_trial_ok":"Nueva configuración de red confirmada y en uso.","msg_net_trial_to":"La nueva configuración de red no se confirmó a tiempo: vuelve a usarse la anterior. Para conservarla, abre de nuevo la página en la nueva dirección y confirma antes de que se agote el tiempo.","msg_net_try":"{if}: conectando a {slot}.","msg_net_try_ko":"{if}: sin conexión a {slot}: {why} (código {rc}).","msg_net_try_rep":"{if}: todavía sin conexión a {slot} tras {n} intentos: {why}.","msg_net_up":"{if}: conectado a {slot}, dirección {how}.","msg_net_wfb_del":"Red Wi-Fi de reserva eliminada: el dispositivo usa ahora solo la red principal.","msg_net_wfb_set":"Red Wi-Fi de reserva guardada: el dispositivo la usa cuando la principal no es accesible.","msg_ntf_test":"Mensaje de prueba.","msg_sec_cert":"Se regeneró el certificado HTTPS.","msg_sec_key_new":"La clave HTTPS ha cambiado: los navegadores volverán a mostrar el aviso. Nueva huella: {fp}","msg_sec_lock":"Dirección {ip} bloqueada durante {s} s tras contraseñas incorrectas.","msg_sec_login_ko":"Contraseña incorrecta desde {ip}.","msg_sec_login_ok":"Sesión iniciada como {role} desde {ip}.","msg_sec_login_unk":"Inicio de sesión rechazado desde {ip}: la cuenta no existe.","msg_sec_logout":"Sesión cerrada ({role}).","msg_sec_pwd":"Se cambió la contraseña del instalador.","msg_sec_pwd_rec":"La contraseña del instalador se sustituyó mediante la ventana de recuperación, desde {ip}.","msg_sec_rec_end":"Ventana de recuperación cerrada sin usarse.","msg_sec_rec_open":"Ventana de recuperación abierta ({how}): hasta que se cierre, desde la red local se puede establecer una nueva contraseña del instalador.","msg_sec_refused":"{n, plural, one {# solicitud rechazada} other {# solicitudes rechazadas}} desde {ip} durante el bloqueo.","msg_sec_save_ko":"No se pudieron guardar las direcciones bloqueadas: un reinicio olvida los bloqueos recientes.","msg_sec_show":"Se mostró un secreto guardado ({what}), solicitud desde {ip}.","msg_sec_unlock":"Bloqueo terminado: {ip}.","msg_sec_upwd":"La contraseña del usuario fue cambiada por: {role}.","msg_setup_wzone":"Reglas Wi-Fi de {z} aplicadas: la radio las confirma.","msg_setup_wzone_ko":"Reglas Wi-Fi de {z} no aplicadas: la radio sigue con las de {r}.","msg_sl_addr":"Dirección de la antena Starlink: {how}.","msg_sl_al_dish_water":"Antena Starlink: agua detectada en la antena.","msg_sl_al_dish_water_ok":"Antena Starlink: agua detectada en la antena, terminado tras {min} min.","msg_sl_al_install_pending":"Antena Starlink: actualización pendiente de instalar.","msg_sl_al_install_pending_ok":"Antena Starlink: actualización pendiente de instalar, terminado tras {min} min.","msg_sl_al_is_heating":"Antena Starlink: calentando (fusión de nieve).","msg_sl_al_is_heating_ok":"Antena Starlink: calentando (fusión de nieve), terminado tras {min} min.","msg_sl_al_low_motor_current":"Antena Starlink: corriente de motor baja.","msg_sl_al_low_motor_current_ok":"Antena Starlink: corriente de motor baja, terminado tras {min} min.","msg_sl_al_lower_signal":"Antena Starlink: señal más baja de lo previsto.","msg_sl_al_lower_signal_ok":"Antena Starlink: señal más baja de lo previsto, terminado tras {min} min.","msg_sl_al_mast_not_vertical":"Antena Starlink: mástil no vertical.","msg_sl_al_mast_not_vertical_ok":"Antena Starlink: mástil no vertical, terminado tras {min} min.","msg_sl_al_motors_stuck":"Antena Starlink: motores bloqueados.","msg_sl_al_motors_stuck_ok":"Antena Starlink: motores bloqueados, terminado tras {min} min.","msg_sl_al_no_eth_link":"Antena Starlink: sin enlace Ethernet.","msg_sl_al_no_eth_link_ok":"Antena Starlink: sin enlace Ethernet, terminado tras {min} min.","msg_sl_al_obs_map_reset":"Antena Starlink: mapa de obstrucciones reiniciado.","msg_sl_al_obs_map_reset_ok":"Antena Starlink: mapa de obstrucciones reiniciado, terminado tras {min} min.","msg_sl_al_obstructed":"Antena Starlink: vista del cielo obstruida.","msg_sl_al_obstructed_ok":"Antena Starlink: vista del cielo obstruida, terminado tras {min} min.","msg_sl_al_power_save_idle":"Antena Starlink: en reposo (ahorro de energía).","msg_sl_al_power_save_idle_ok":"Antena Starlink: en reposo (ahorro de energía), terminado tras {min} min.","msg_sl_al_psu_throttle":"Antena Starlink: fuente de alimentación ralentizada por el calor.","msg_sl_al_psu_throttle_ok":"Antena Starlink: fuente de alimentación ralentizada por el calor, terminado tras {min} min.","msg_sl_al_router_water":"Antena Starlink: agua detectada en el router Starlink.","msg_sl_al_router_water_ok":"Antena Starlink: agua detectada en el router Starlink, terminado tras {min} min.","msg_sl_al_slow_eth":"Antena Starlink: enlace Ethernet lento.","msg_sl_al_slow_eth_100":"Antena Starlink: enlace Ethernet a 100 Mb/s.","msg_sl_al_slow_eth_100_ok":"Antena Starlink: enlace Ethernet a 100 Mb/s, terminado tras {min} min.","msg_sl_al_slow_eth_ok":"Antena Starlink: enlace Ethernet lento, terminado tras {min} min.","msg_sl_al_telem_stale":"Antena Starlink: telemetría de la antena desactualizada.","msg_sl_al_telem_stale_ok":"Antena Starlink: telemetría de la antena desactualizada, terminado tras {min} min.","msg_sl_al_thermal_shutdown":"Antena Starlink: apagada por sobrecalentamiento.","msg_sl_al_thermal_shutdown_ok":"Antena Starlink: apagada por sobrecalentamiento, terminado tras {min} min.","msg_sl_al_thermal_throttle":"Antena Starlink: ralentizada por el calor.","msg_sl_al_thermal_throttle_ok":"Antena Starlink: ralentizada por el calor, terminado tras {min} min.","msg_sl_al_unexpected_location":"Antena Starlink: ubicación inesperada.","msg_sl_al_unexpected_location_ok":"Antena Starlink: ubicación inesperada, terminado tras {min} min.","msg_sl_al_upsu_port_slow":"Antena Starlink: puerto de router de la fuente lento.","msg_sl_al_upsu_port_slow_ok":"Antena Starlink: puerto de router de la fuente lento, terminado tras {min} min.","msg_sl_cfg_ko":"Ajuste Starlink {k} no cambiado ({e}).","msg_sl_cfg_ok":"Ajuste Starlink {k} cambiado: {v}.","msg_sl_dis_account_disabled":"Servicio Starlink desactivado: cuenta Starlink desactivada.","msg_sl_dis_account_disabled_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_aviation":"Servicio Starlink desactivado: límites aeronáuticos vigentes.","msg_sl_dis_aviation_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_blocked_area":"Servicio Starlink desactivado: zona no atendida.","msg_sl_dis_blocked_area_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_blocked_country":"Servicio Starlink desactivado: país no atendido.","msg_sl_dis_blocked_country_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_cell_disabled":"Servicio Starlink desactivado: celda de servicio desactivada.","msg_sl_dis_cell_disabled_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_in_ocean":"Servicio Starlink desactivado: en el mar sin plan marítimo.","msg_sl_dis_in_ocean_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_moving_too_fast":"Servicio Starlink desactivado: en movimiento demasiado rápido para el plan.","msg_sl_dis_moving_too_fast_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_no_active_account":"Servicio Starlink desactivado: ninguna cuenta Starlink activa.","msg_sl_dis_no_active_account_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_other":"Servicio Starlink desactivado: {c}.","msg_sl_dis_other_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_outside_home":"Servicio Starlink desactivado: fuera de la región del plan.","msg_sl_dis_outside_home_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_overage_sandbox":"Servicio Starlink desactivado: datos del plan agotados.","msg_sl_dis_overage_sandbox_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_roam_restricted":"Servicio Starlink desactivado: itinerancia no permitida por el plan.","msg_sl_dis_roam_restricted_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_too_far":"Servicio Starlink desactivado: demasiado lejos de la dirección del servicio.","msg_sl_dis_too_far_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_unknown_location":"Servicio Starlink desactivado: posición desconocida para la antena.","msg_sl_dis_unknown_location_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_dis_unsupported_version":"Servicio Starlink desactivado: firmware de la antena ya no compatible.","msg_sl_dis_unsupported_version_ok":"Servicio Starlink activo de nuevo tras {min} min.","msg_sl_enum_unknown":"Campo Starlink {f}: valor desconocido {n}.","msg_sl_field":"Campo Starlink {f} ausente en este firmware de la antena: no se muestra.","msg_sl_found":"Antena Starlink encontrada ({how}, a través de {via}).","msg_sl_fw":"Firmware de la antena Starlink {v}.","msg_sl_lost":"La antena Starlink no responde.","msg_sl_lost_ok":"La antena Starlink responde de nuevo tras {min} min.","msg_sl_ob_na":"Este firmware de la antena no envía el mapa del cielo.","msg_sl_ob_nd":"La antena aún no ha cartografiado el cielo.","msg_sl_ob_now":"La antena está obstruida en este momento.","msg_sl_ob_ns":"La antena envía el mapa del cielo pero no los datos de obstrucción.","msg_sl_ob_obs":"Hay obstáculos que interrumpen la vista del cielo de la antena.","msg_sl_ob_ok":"La antena no ve obstáculos.","msg_sl_out_actuator":"Conexión Starlink caída: motores en movimiento.","msg_sl_out_actuator_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_out_booting":"Conexión Starlink caída: arranque.","msg_sl_out_booting_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_out_cable_test":"Conexión Starlink caída: prueba del cable.","msg_sl_out_cable_test_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_out_inhibit_rf":"Conexión Starlink caída: radio inhibida.","msg_sl_out_inhibit_rf_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_out_no_downlink":"Conexión Starlink caída: sin enlace descendente.","msg_sl_out_no_downlink_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_out_no_pings":"Conexión Starlink caída: sin respuestas de la red.","msg_sl_out_no_pings_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_out_no_sats":"Conexión Starlink caída: sin satélites.","msg_sl_out_no_sats_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_out_no_schedule":"Conexión Starlink caída: sin planificación de satélites.","msg_sl_out_no_schedule_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_out_obstructed":"Conexión Starlink caída: obstrucción.","msg_sl_out_obstructed_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_out_other":"Conexión Starlink caída: {c}.","msg_sl_out_other_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_out_sky_search":"Conexión Starlink caída: búsqueda del cielo.","msg_sl_out_sky_search_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_out_sleeping":"Conexión Starlink caída: reposo (ahorro de energía).","msg_sl_out_sleeping_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_out_stowed":"Conexión Starlink caída: en reposo.","msg_sl_out_stowed_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_out_thermal_shutdown":"Conexión Starlink caída: sobrecalentamiento.","msg_sl_out_thermal_shutdown_ok":"Conexión Starlink restablecida tras {min} min.","msg_sl_overage":"Velocidad Starlink limitada: datos por encima del plan.","msg_sl_overage_ok":"Límite de velocidad Starlink retirado tras {min} min.","msg_sl_proto_ko":"Los campos de la antena Starlink no se pueden leer ({e}).","msg_sl_proto_ko_ok":"Los campos de la antena Starlink se leen de nuevo tras {min} min.","msg_sl_proto_res":"Campos de la antena Starlink leídos (API {v}).","msg_sl_pt_ccw":"Gira la antena {d}° en sentido antihorario.","msg_sl_pt_conv":"La antena aún está afinando su orientación (incertidumbre {unc}°).","msg_sl_pt_cw":"Gira la antena {d}° en sentido horario.","msg_sl_pt_down":"Baja el apuntamiento de la antena {d}°.","msg_sl_pt_flat":"La antena está alineada pero demasiado plana.","msg_sl_pt_flat2":"La antena está alineada pero plana de forma crítica.","msg_sl_pt_move":"La antena se está moviendo con sus motores.","msg_sl_pt_na":"Este firmware de la antena no envía los datos de apuntamiento.","msg_sl_pt_nv":"La antena aún no conoce su orientación ({est}).","msg_sl_pt_off":"La antena no está alineada.","msg_sl_pt_ok":"La antena está alineada.","msg_sl_pt_up":"Sube el apuntamiento de la antena {d}°.","msg_sl_raw_trunc":"Datos sin procesar cortados a {kib} KiB: la antena envió más de lo que muestra el gateway.","msg_sl_reboot_soon":"La antena Starlink se reinicia por una actualización en {in} min: la conexión se corta unos minutos.","msg_sl_reboot_soon_ok":"El reinicio programado de la antena Starlink ha terminado ({min} min).","msg_sl_selftest":"Autoprueba de la antena Starlink fallida ({c}).","msg_sl_selftest_ok":"Autoprueba de la antena Starlink superada de nuevo tras {min} min.","msg_sl_sleep_soon":"La antena Starlink entra en reposo (ahorro de energía) en {in} min: el gateway pierde esta conexión.","msg_sl_sleep_soon_ok":"La ventana de reposo de la antena Starlink ha empezado o se canceló ({min} min).","msg_sl_stowed":"La antena Starlink está en posición de reposo: sin conexión.","msg_sl_stowed_ok":"La antena Starlink salió de la posición de reposo tras {min} min.","msg_sl_upd_disabled":"Actualización de la antena Starlink: actualizaciones desactivadas.","msg_sl_upd_faulted":"Actualización de la antena Starlink: actualización fallida.","msg_sl_upd_fetching":"Actualización de la antena Starlink: descargando.","msg_sl_upd_idle":"Actualización de la antena Starlink: inactivo.","msg_sl_upd_other":"Actualización de la antena Starlink: {c}.","msg_sl_upd_post_check":"Actualización de la antena Starlink: comprobación posterior.","msg_sl_upd_pre_check":"Actualización de la antena Starlink: comprobación previa.","msg_sl_upd_reboot_required":"Actualización de la antena Starlink: reinicio necesario.","msg_sl_upd_writing":"Actualización de la antena Starlink: instalando.","msg_sys_board_fault":"La placa no respondió del todo al arrancar: algunas de sus funciones pueden no funcionar.","msg_sys_boot":"Dispositivo iniciado: {why} ({rr}).","msg_sys_boot_fault":"El dispositivo se reinició tras un fallo: {rr}.","msg_sys_clock_bad":"La fecha y la hora no son válidas.","msg_sys_clock_bad_ok":"Fecha y hora válidas de nuevo tras {min} min.","msg_sys_devmode":"{on, plural, =0 {Modo desarrollador desactivado} other {Modo desarrollador activado}} desde {ip}.","msg_sys_https_ko":"La conexión segura (HTTPS) no pudo iniciarse: al dispositivo le falta memoria. La página sigue funcionando por http; el dispositivo sigue reintentándolo por sí solo. Un reinicio desde Sistema puede restablecerla antes.","msg_sys_https_ko_ok":"La conexión segura (HTTPS) vuelve a estar activa (tras {min} min).","msg_sys_pwd_rec_ko":"La contraseña de instalador NO se ha sustituido: el dispositivo no pudo guardar la recuperación. Sigue valiendo la contraseña anterior; abre de nuevo la ventana de recuperación.","msg_sys_reset_ko":"El último restablecimiento no borró todos los ajustes guardados. Repite el restablecimiento antes de entregar el dispositivo.","msg_sys_save_ko":"No se pudo escribir un ajuste en la memoria del dispositivo: los cambios hechos desde entonces se pierden en el próximo reinicio. Descarga una copia de seguridad y contacta con el soporte si se repite.","msg_sys_text_refused":"Texto escrito desde Home Assistant rechazado y restaurado. {why}","msg_sys_wiped":"Los ajustes guardados se borraron antes de este inicio: {how, plural, =1 {restablecimiento de red y contraseña con el botón} =2 {restablecimiento de fábrica con el botón} =3 {restablecimiento de fábrica desde la página} =5 {borrado fuera de los controles del dispositivo (una herramienta de programación o el sistema tras un fallo de la memoria)} other {pertenecían a otro producto}}. Si nadie lo pidió, comprueba quién puede acceder al dispositivo y configúralo de nuevo.","msg_upd_run_left":"{by} dejó fuera {k}: su última comprobación ha fallado.","msg_uplink_en":"{if} {on}.","msg_uplink_nolease":"El Wi-Fi va primero, pero no tiene dirección de su router: el tráfico sale por el cable.","msg_uplink_nolease_ok":"El Wi-Fi vuelve a tener su dirección: el tráfico sale por él (tras {min} min).","msg_uplink_path":"El tráfico no sale por {exp} como prevé la prioridad, sino por {dev}: {why}.","msg_uplink_path_ko":"Desde hace más de una comprobación el tráfico sale por {dev} en lugar de {exp}: {why}. Revisa la prioridad de las conexiones y el router.","msg_uplink_path_ko_ok":"El tráfico vuelve a salir por la conexión prevista (tras {min} min).","msg_uplink_path_ok":"El tráfico vuelve a salir por la conexión prevista (tras {min} min).","msg_uplink_prio":"Prioridad de conexión: {mode}, primero {first}.","msg_uplink_refused":"Cambio de prioridad rechazado: {why}.","mw_con_ap":"el punto de acceso de recuperación","mw_con_eth":"el cable","mw_con_sta":"la red Wi-Fi principal","mw_con_wfb":"la red Wi-Fi de reserva","mw_dev_none":"ninguna interfaz","mw_e_check":"no confirmado por la relectura","mw_e_dish":"rechazado por la antena","mw_e_gone":"la antena ya no la ofrece","mw_e_noans":"sin respuesta","mw_e_parse":"respuesta no legible","mw_e_perm":"no compatible con esta versión","mw_e_refl":"la antena rechazó la solicitud del esquema","mw_e_unimpl":"solicitud desconocida para este firmware de la antena","mw_err_confirm":"no se pudo confirmar la nueva versión","mw_err_dl":"descarga fallida","mw_err_dns":"nombre del servidor no encontrado (DNS)","mw_err_http":"error del servidor","mw_err_img":"imagen no válida","mw_err_manifest":"información de actualización no válida","mw_err_md5":"suma de comprobación incorrecta","mw_err_mem":"no hay suficiente memoria libre para iniciar la comprobación","mw_err_net":"sin red","mw_err_plat":"el dispositivo no pudo verificar ni iniciar la nueva imagen","mw_err_power":"la alimentación de las válvulas no se apagó","mw_err_sig":"firma no válida","mw_err_timeout":"el servidor no respondió a tiempo","mw_err_tls":"falló la conexión segura","mw_exp_eth":"el cable","mw_exp_wifi":"la Wi-Fi","mw_f_days":"días","mw_f_dur":"duración","mw_f_enable":"habilitado","mw_f_every_n":"intervalo en días","mw_f_from":"primer día","mw_f_mode":"modo","mw_f_start":"hora de inicio","mw_first_eth":"el cable","mw_first_wifi":"la Wi-Fi","mw_from_ap":"el punto de acceso de recuperación","mw_from_eth":"el cable","mw_from_wifi":"la Wi-Fi","mw_how_auto":"automática","mw_how_boot":"botón BOOT","mw_how_btn":"botón","mw_how_cli":"consola","mw_how_dhcp":"recibida del router (DHCP)","mw_how_manual":"dirección configurada por el instalador","mw_how_page":"página de ajustes","mw_how_restore":"restauración de una copia de seguridad","mw_how_static":"fija (estática)","mw_how_wizard":"configuración inicial","mw_if_eth":"el cable","mw_if_wifi":"la Wi-Fi","mw_ip_all":"todas las direcciones","mw_k_defer":"aplazamiento de 3 días de las actualizaciones","mw_k_net.ssid":"la red Wi-Fi principal","mw_k_net.wfb":"la red Wi-Fi de reserva","mw_k_ps":"ahorro de energía","mw_k_rb_hour":"hora de reinicio para actualizaciones","mw_k_snow":"modo de deshielo","mw_mode_auto":"automática","mw_mode_manual":"manual","mw_on_off":"deshabilitado","mw_on_on":"habilitado","mw_role_admin":"instalador","mw_role_user":"usuario","mw_rr_brownout":"caída de la tensión de alimentación","mw_rr_deepsleep":"despertar del reposo","mw_rr_ext":"pin de reset","mw_rr_int_wdt":"watchdog de interrupciones","mw_rr_other":"otra causa","mw_rr_panic":"fallo del firmware","mw_rr_poweron":"encendido","mw_rr_sw":"reinicio por software","mw_rr_task_wdt":"watchdog de tareas","mw_rr_wdt":"watchdog","mw_slot_fb":"la red Wi-Fi de reserva","mw_slot_lan":"la red cableada","mw_slot_pri":"la red Wi-Fi principal","mw_snow_ALWAYS_OFF":"siempre apagado","mw_snow_ALWAYS_ON":"siempre activo","mw_snow_AUTO":"automático","mw_src_ha":"Home Assistant","mw_src_s1":"programa 1","mw_src_s2":"programa 2","mw_src_s3":"programa 3","mw_src_web":"a mano, desde la página","mw_to_ap":"el punto de acceso de recuperación","mw_to_eth":"el cable","mw_to_wifi":"la Wi-Fi","mw_up_down":"ausente","mw_up_up":"activo","mw_v_public":"página pública","mw_v_station":"solo acceso de estación","mw_via_ap":"el punto de acceso de recuperación","mw_via_eth":"el cable","mw_via_lan":"la red local","mw_via_wifi":"la Wi-Fi","mw_what_ap":"punto de acceso","mw_what_hakey":"clave API","mw_what_rain":"lluvia","mw_what_wfb":"Wi-Fi de respaldo","mw_what_wifi":"Wi-Fi","mw_what_wind":"viento","mw_why_accepted":"aceptada por el instalador","mw_why_ap_stop":"apagado por un comando","mw_why_ap_time":"tiempo agotado","mw_why_ap_up":"el dispositivo está conectado a la red","mw_why_ap_user":"solicitado por el usuario","mw_why_assoc":"el punto de acceso rechazó la conexión. Puede tener demasiados dispositivos conectados o un filtro de dispositivos","mw_why_auth":"el punto de acceso no completó el acceso. Comprueba la contraseña; una señal débil da el mismo fallo","mw_why_dev":"herramientas de desarrollo","mw_why_dhcp":"el router no asignó una dirección. Comprueba su servicio DHCP o configura una dirección fija","mw_why_factory":"restablecimiento de fábrica","mw_why_force":"solicitado de todos modos tras fallar la comprobación de la antigua red principal","mw_why_gw":"el router no respondió en la dirección de puerta de enlace indicada","mw_why_gw_ko":"el router no responde. Comprueba que esté encendido o la configuración de direcciones","mw_why_ha":"reinicio desde Home Assistant","mw_why_img":"imagen no válida","mw_why_io":"no se pudo escribir en la memoria","mw_why_load":"el sistema no la aceptó","mw_why_lost":"el punto de acceso ya no se recibe. Comprueba que esté encendido y la señal","mw_why_metric":"la ruta predeterminada de la otra conexión tiene la métrica más baja","mw_why_network":"configuración de red cambiada","mw_why_no_ap":"red no encontrada. Comprueba que el punto de acceso esté encendido y al alcance, el nombre de la red y que la red esté protegida como se configuró","mw_why_no_cfg":"no hay ninguna red configurada","mw_why_no_ext":"el router responde, su conexión a Internet no. Comprueba el router o la línea del proveedor","mw_why_no_link":"el cable no tiene enlace. Comprueba el cable de red y el puerto del switch o del router","mw_why_no_net":"ninguna de las redes configuradas es accesible","mw_why_nogw":"la conexión prevista no tiene ruta predeterminada","mw_why_noroute":"el sistema no tiene ruta hacia Internet","mw_why_offline":"el dispositivo no estaba conectado","mw_why_other":"fallo no clasificado","mw_why_paired":"dirección fijada","mw_why_portal":"la red pide iniciar sesión en una página web antes de dar acceso a Internet","mw_why_power":"encendido","mw_why_prod":"destinada a otro producto","mw_why_product":"cambio de producto","mw_why_req":"reinicio solicitado","mw_why_restore":"restauración de una copia de seguridad","mw_why_rule":"una regla de enrutamiento envía el tráfico a otro sitio","mw_why_sec":"la red se encontró, pero su protección no coincide con la configurada. Comprueba los ajustes de seguridad del punto de acceso","mw_why_seen":"nueva dirección en espera","mw_why_setup":"fin de la configuración inicial","mw_why_sig":"firma no válida","mw_why_test":"la comprobación de la nueva configuración falló","mw_why_unknown":"causa no registrada","mw_why_update":"actualización de firmware","mw_why_user":"reinicio pedido por el usuario","mw_why_weak":"la red se recibe, pero la señal es demasiado débil. Acerca el dispositivo o el punto de acceso","mw_why_wifi":"no se alcanzó la red Wi-Fi","next":"Próximo inicio","next_day":"Día siguiente","next_week":"Semana siguiente","no_irr":"Sin riego este día.","now_run":"Regando","ntp":"Servidores NTP","offline":"Dispositivo inaccesible","ok":"OK","ovl":"Solapamiento","ovl_ban":"{count} zonas abiertas a la vez {from}–{to}: {zones}","pause":"Pausar programas","paused":"Programas en pausa","pick_date":"Elegir un día","pick_day":"Elige al menos un día.","pick_zone":"Incluye al menos una zona.","prev_day":"Día anterior","prev_week":"Semana anterior","r":"Rápido","rain":"Lluvia","rain_attr":"Atributo (opcional)","rain_badv":"Valor no numérico (¿entidad o atributo erróneo?)","rain_ent":"Entidad de lluvia de las últimas 24 h (entity_id)","rain_old":"Valor de más de 6 h: ignorado","rain_skip":"Omisión por lluvia","rain_thr":"Umbral","rainskip":"Inicios omitidos por lluvia","rainskip_nx":"Próximo inicio, zona resguardada: {zone}, {when}.","rainskip_sh":"Las zonas resguardadas de la lluvia arrancan igualmente.","restart_b":"Reiniciar","rtc":"Reloj RTC","rtc_abs":"no detectado","rtc_bad":"presente, hora perdida (¿pila?)","rtc_ok":"presente, hora válida","s":"Sistema","saved":"Guardado","sec":"Seguridad","seq_hdr":"Zonas en secuencia","signal":"Señal","silence":"Silenciar alarma","slot":"Franja","st":"Estado","start":"Inicio","sunrise":"Amanecer","sunset":"Atardecer","time":"Fecha y hora","tls_crt":"Huella del certificado (SHA-256)","tls_note":"El certificado lo crea el propio dispositivo, por eso los navegadores muestran un aviso la primera vez. Antes de aceptarlo, comprueba que la huella mostrada por el navegador coincide con esta.","tls_spki":"Huella de la clave (SHA-256)","today":"hoy","turn_off_slot":"Desactivar la franja {slot}","tz":"Zona horaria","un_i":"Imperiales","un_m":"Métricas","uni":"En secuencia rápida","units":"Unidades","up":"Subir","uptime":"Encendido desde hace","vp":"Alimentación de válvulas","vp_off":"Sin tensión","vp_on":"Con tensión","w_dir":"Dirección","w_gust":"Ráfaga","w_spd":"Velocidad","w_thr_g":"Umbral ráfaga","w_thr_u":"Umbral media (10 min)","wd_e":"E","wd_n":"N","wd_ne":"NE","wd_nw":"NO","wd_s":"S","wd_se":"SE","wd_sw":"SO","wd_w":"O","wfb_chip":"Wi-Fi de respaldo","wifi":"Wi-Fi","wind_h":"Viento","wind_ign":"Ignorar viento","wind_ignd":"Viento ignorado hasta el final de este ciclo","wind_nosrc":"Sin fuente meteorológica: elígela en la tarjeta Tiempo","wind_over_nx":"Viento sobre el umbral: los próximos inicios programados esperan a que baje.","wp":"Pausa por viento","wp_res":"Reanudación prevista a las {time} (en {dur}), tras 10 min bajo los umbrales","wp_skip":"Si el viento sigue fuerte, el resto del ciclo se salta a las {time}, al terminar la ventana","wp_win":"ventana hasta las {time}","wp_zs":"En pausa: {list}","ws_now":"Hora del teléfono","ww":"Esperando a que baje el viento","ww_zs":"En espera: {list}","wx":"Tiempo","wx_24":"24 h","wx_7":"7 días","wx_c":"Coeficientes","wx_c_off":"Adaptación de duraciones apagada: no se calcula ningún coeficiente. Se activa en Sistema → Tiempo.","wx_g":"Gráficos","wx_s":"Sensores","wxp_0":"Solo acceso a la estación","wxp_0h":"Sin iniciar sesión solo se ve la página de acceso.","wxp_nosrc":"No hay fuente meteorológica configurada: la página pública aún no se muestra.","x_all_zones":"Todas las zonas","x_bad_ent":"ID de entidad como sensor.rain_today","x_close_q":"¿Cerrar todas las válvulas?","x_closed":"Cerrada","x_d":"d","x_device":"Dispositivo","x_diag":"Diagnóstico","x_down":"Bajar","x_eco_none":"Todos los campos del último envío ya están en Sensores","x_eco_pair":"Emparejamiento","x_end":"termina","x_ev_all":"Mostrar todos","x_ev_end":"{zone}: terminada","x_ev_less":"Mostrar menos","x_ev_none":"Ningún evento en las últimas 48 horas","x_ev_run":"{zone}: iniciada, {min} min","x_ev_set1":"Franja {slots} escrita en {count, plural, one {# zona} other {# zonas}}","x_ev_setn":"Franjas {slots} escritas en {count, plural, one {# zona} other {# zonas}}","x_feed_stale":"La estación meteorológica no se actualiza","x_feed_unpaired":"Estación meteorológica no emparejada","x_full_day":"Día completo","x_fwm":"Actualizaciones de firmware","x_fwsrc":"Origen de las actualizaciones","x_irrigation":"Riego","x_log":"Eventos","x_man_open":"Apertura manual","x_no":"No","x_no_dev":"No se ha encontrado ningún dispositivo Irry en Home Assistant.","x_no_svc":"Acciones de Irry no encontradas: actualiza el firmware del dispositivo y recarga la integración ESPHome","x_open":"Abierta","x_ovl_pos":"{count, plural, one {# posible solapamiento} other {# posibles solapamientos}} (duraciones programadas)","x_ovl_poss":"Posible solapamiento","x_ovl_sum":"{count, plural, one {# solapamiento} other {# solapamientos}}, hasta {max} zonas a la vez","x_ovl_today":"{count} con las duraciones de hoy","x_planned":"Programado","x_position":"Posición en uso","x_pressure":"Presión","x_problems":"Problemas","x_pt":"Cultivo","x_rain_daily":"Lluvia diaria","x_rain_day":"lluvia {rain} {u}","x_rain_unit":"la unidad del valor no es mm: valor ignorado","x_restart_q":"¿Reiniciar el dispositivo?","x_saving":"Guardando…","x_sec_ev":"Último evento de seguridad","x_sec_for":"{ip} durante {d}","x_sec_list":"Bloqueadas hasta","x_sec_lock":"Bloqueo de acceso","x_sec_until":"{ip} hasta las {t}","x_station":"Estación","x_sun":"Sol","x_tab_now":"Actual","x_tail":"Continúa del día anterior","x_today_est":"≈ {min} min hoy","x_tsrc":"Origen de la hora","x_tvalid":"Hora válida","x_un_auto":"Automáticas (zona horaria)","x_unav":"No disponible","x_wd_collecting":"Recogiendo datos meteorológicos","x_wd_ene":"ENE","x_wd_ese":"ESE","x_wd_fallback":"Datos meteorológicos parciales: se usan valores de reserva","x_wd_missing":"Faltan datos meteorológicos","x_wd_nne":"NNE","x_wd_nnw":"NNO","x_wd_sse":"SSE","x_wd_ssw":"SSO","x_wd_wnw":"ONO","x_wd_wsw":"OSO","x_wdata":"Datos meteorológicos","x_why_hist":"mantén pulsado para el historial","x_why_noalarm":"Ninguna alarma activa","x_why_nozone":"Ninguna zona abierta","x_wifi_fb":"Conectado a la Wi-Fi de reserva","x_wifi_pri":"Principal","x_wind_over":"Viento sobre el umbral","x_wind_res":"Reanudación tras el viento","x_wsrc":"Fuente meteorológica","x_yes":"Sí","x_zf":"Factor de la zona","x_zname":"Nombre de la zona","x_zone_n":"Zona {n}","x_zoom":"Solo horas de riego","z_off":"Sin programa","zones":"Zonas"},"pt":{"acc_admin":"Instalador","acc_user":"Utilizador","active":"Ativo","all":"Todas","allok":"Tudo em ordem","applied":"Turno {slot} escrito em {count, plural, one {# zona} other {# zonas}}","apply":"Aplicar ao turno {slot}","aux_def":"Aux","aux_m":"Modo Aux","aux_m_last":"No arranque: último estado","aux_m_off":"No arranque: sempre OFF","aux_m_on":"No arranque: sempre ON","aux_m_sync":"Sincronizado com as zonas","aux_name":"Nome Aux","aux_tof":"Atraso ao desligar (s)","aux_ton":"Atraso ao ligar (s)","buz":"Alarme sonoro","buz_from":"Silêncio das","buz_h":"Com um alarme ativo (por exemplo hora inválida) o besouro emite 3 bipes curtos a cada 30 s; também apita quando uma válvula abre ou fecha. Silenciar, ou um toque curto no botão BOOT, para-o até o alarme desaparecer. Com a hora inválida o período de silêncio não se aplica.","buz_off":"Desligado","buz_on":"Ligado","buz_q":"Período de silêncio","buz_to":"Às","cfg":"Configuração","ch_ha_lost":"Home Assistant não ligado","ch_net_lost":"Wi-Fi não ligado","ch_rain_bad":"Chuva: {why}","ch_time_bad":"Hora inválida","ch_trial":"Teste de rede em curso","ch_wind_old":"Vento: dados ausentes ou antigos, rega","close_all":"Fechar todas","day_list":"Lista do dia","days":"Dias","days_u":"dias","dm_even":"Pares","dm_every":"A cada N","dm_odd":"Ímpares","dm_week":"Semana","dur":"Duração","dur_zone":"Duração por zona","e_adminpwd":"Palavra-passe de instalador errada","e_alt":"Altitude entre {lim_alt_lo} e {lim_alt_hi} m","e_appwd":"A palavra-passe do ponto de acesso deve ter de {lim_appw_lo} a {lim_appw_hi} caracteres","e_auth":"Sessão expirada: inicie sessão novamente","e_aux":"Comando Aux inválido","e_aux_ota":"Atualização de firmware em curso: Aux não pode ser acionado agora","e_aux_sync":"Aux segue as válvulas (modo Sync)","e_aux_zone":"Aux indisponível: R8 é uma zona","e_auxdly":"Atrasos Aux: ligar de {lim_aux_on_lo} a {lim_aux_on_hi} s, desligar de {lim_aux_off_lo} a {lim_aux_off_hi} s","e_auxlabel":"Nome Aux demasiado longo: no máximo {lim_lbl} bytes (letras acentuadas e emoji ocupam mais de um)","e_auxmode":"Modo Aux inválido","e_bad_request":"Pedido inválido","e_badlogin":"Utilizador ou palavra-passe incorretos","e_bk_busy":"Outra operação em curso: tente daqui a pouco","e_bk_crypt":"Falhou a cifra da cópia de segurança no dispositivo: tente novamente e, se voltar a acontecer, reinicie o dispositivo","e_bk_expired":"A cópia já não está disponível: crie-a novamente","e_bk_factory":"Indisponível antes da primeira configuração","e_bk_file":"Não é um ficheiro de cópia válido","e_bk_nofile":"Nenhuma cópia em espera: carregue-a novamente","e_bk_pending":"Atualização de firmware em curso ou em verificação: tente mais tarde","e_bk_prod":"A cópia pertence a outro produto","e_bk_pwd":"Palavra-passe errada ou ficheiro danificado: nada foi alterado","e_bk_pwd_len":"A palavra-passe deve ter de {min} a {max} caracteres","e_bk_pwfmt":"A cópia contém palavras-passe num formato que este firmware não aceita: nada foi alterado","e_bk_ram":"Memória livre insuficiente: reinicie o dispositivo e tente novamente","e_bk_size":"Ficheiro demasiado grande: não é uma cópia","e_bk_val":"Valor inválido na cópia ({it}): nada foi alterado","e_bk_valves":"Há válvulas abertas: feche-as primeiro","e_bk_var":"A cópia vem de outro modelo de placa: nada foi alterado","e_bk_ver":"Formato de cópia não suportado por este firmware","e_buzzer":"Definição do som de alarme inválida (com período de silêncio, início e fim têm de ser diferentes)","e_clock":"Hora do telemóvel inválida","e_clock_valid":"A hora já é válida (sincronizada pela rede)","e_confirm":"Escreva FACTORY para confirmar","e_csrf":"Pedido recusado: recarregue a página","e_cur_req":"Introduza a palavra-passe atual","e_curpwd":"Palavra-passe atual errada","e_days":"Dias inválidos","e_dns1":"DNS 1 inválido","e_dns2":"DNS 2 inválido","e_dur":"Duração inválida","e_eco_nocand":"Nenhum endereço novo do gateway para aceitar","e_eco_nodump":"Nada recebido de um gateway Ecowitt desde o último reinício","e_ent":"Entidade inválida (ex. sensor.rain_24h)","e_etr":"Referência entre {lim_etr_lo} e {lim_etr_hi} mm","e_factory":"Dispositivo na primeira configuração: conclua primeiro a configuração","e_from":"Primeiro dia de “a cada N dias” inválido","e_fw_busy":"Outra operação em curso: tente daqui a pouco","e_fw_debug_auto":"Uma compilação de programador não instala atualizações automaticamente: escolha Notificar ou Desligado","e_fw_force":"Esta versão tem de ser confirmada na app","e_fw_img":"Atualização recusada: esta imagem não é para este dispositivo","e_fw_key":"Atualização recusada: a assinatura não corresponde à chave deste dispositivo (imagem assinada com outra chave, por exemplo uma compilação de teste, ou modificada depois da assinatura)","e_fw_mem":"Memória livre insuficiente neste momento: tente daqui a um minuto","e_fw_min":"Atualização recusada: este produto não aceita um ficheiro de uma versão anterior à {min}","e_fw_none":"Nenhuma atualização disponível: verifique de novo","e_fw_off":"A atualização pela internet está desligada","e_fw_old":"Atualização recusada: o ficheiro não tem uma versão de firmware legível","e_fw_rejected":"Esta versão foi descartada","e_fw_sig":"Atualização recusada: o bloco de assinatura está malformado (ficheiro corrompido)","e_fw_timeout":"Atualização não verificada a tempo (dispositivo ocupado): carregue-a de novo","e_fw_unsigned":"Atualização recusada: imagem não assinada. As versões de produção só aceitam firmware assinado pelo fabricante; um firmware próprio instala-se por USB.","e_fw_window":"Agora não: válvulas abertas, um programa nos próximos 10 minutos ou uma pausa por vento","e_fw_write":"Atualização falhou ao gravar: o dispositivo mantém o firmware atual","e_generic":"Erro: {err}","e_gw":"Gateway inválido","e_gw_subnet":"Gateway fora da sub-rede","e_https_down":"A ligação segura (HTTPS) não está ativa: agora não é possível enviar palavras-passe. Tente de novo dentro de um minuto; se continuar, reinicie o dispositivo","e_https_required":"Esta alteração requer a ligação segura: abra a página com https","e_ip":"Endereço IP inválido","e_ip_gw":"O IP e o gateway são iguais","e_ip_host":"IP não utilizável nesta sub-rede","e_label":"Nome da zona demasiado longo: no máximo {lim_lbl} bytes (letras acentuadas e emoji ocupam mais de um)","e_label_req":"Introduza um nome","e_lang":"Idioma não suportado","e_lat":"Latitude entre {lim_lat_lo} e {lim_lat_hi}","e_limit":"Programa recusado: mais de 3 zonas abertas ao mesmo tempo","e_limit_at":"Programa recusado: {count} zonas abertas ao mesmo tempo (máx. 3) · {when} {from}–{to} · {zones}","e_locked":"Demasiadas palavras-passe erradas a partir deste endereço: tente novamente dentro de {t}.","e_log_io":"Não foi possível ler o registo da memória do dispositivo: tente de novo; se continuar a falhar, reinicie o dispositivo","e_lon":"Longitude entre {lim_lon_lo} e {lim_lon_hi}","e_lost":"Esta página perdeu o dispositivo: recarregue-a. Se o navegador voltar a pedir para aceitar o certificado, aceite-o; se a página não abrir, verifique se o dispositivo está ligado","e_manmax":"Rega manual máxima: de {lim_man_lo} a {lim_man_hi} minutos","e_mask":"Máscara de sub-rede inválida","e_mem":"Memória do dispositivo insuficiente: tente de novo dentro de momentos","e_met":"Definições meteorológicas inválidas","e_meth":"Método de rega inválido","e_mode":"Modo de repetição inválido","e_n":"Intervalo “a cada N dias” inválido","e_name":"Nome do dispositivo: no máximo {lim_name} bytes (letras acentuadas e emoji ocupam mais de um), sem caracteres de controlo","e_net":"O dispositivo não responde: verifique a ligação e tente novamente","e_no_clock":"A cada N dias precisa de uma data de início: o relógio do dispositivo não está acertado","e_no_day":"Escolha pelo menos um dia da semana","e_no_wfb":"Nenhuma rede de reserva guardada","e_no_zone":"Escolha pelo menos uma zona","e_nodata":"Ainda não há um dia completo de dados: tente amanhã.","e_not_factory":"Configuração já concluída: recarregue a página","e_notrial":"Não confirmada: o teste de rede terminou, veja o resultado.","e_nowind":"Nenhuma pausa por vento em curso","e_ntf_seq":"Mensagem desconhecida","e_ntf_wait":"Um teste acabou de ser enviado: aguarde alguns segundos","e_ntp":"Servidor NTP inválido","e_off":"Lista de faixas a desligar inválida","e_on":"Valor inválido para o rádio Wi-Fi: ligado ou desligado","e_open_limit":"Já há 3 zonas abertas: feche uma primeiro","e_ota_busy":"Não é possível agora: atualização em curso ou novo firmware ainda em verificação","e_ota_factory":"Atualização indisponível antes da configuração inicial","e_ota_pv":"Atualização de firmware em curso ou em verificação: as válvulas ainda não podem abrir","e_par_mid":"Com dias pares ou ímpares a sequência tem de terminar antes da meia-noite: comece mais cedo ou encurte-a.","e_pause":"Valor de suspensão inválido: 0 ou 1","e_pfx":"Prefixo inválido (p. ex. sensor.gw2000a)","e_plan_busy":"O dispositivo está ocupado: a alteração não foi guardada, tente daqui a pouco","e_pri_open":"A rede principal não tem palavra-passe: uma rede aberta não pode ser a de reserva","e_prio":"Prioridade inválida: escolha automática, ou manual com o caminho que vai primeiro","e_pwd":"A palavra-passe deve ter de {lim_pw_lo} a {lim_pw_hi} caracteres","e_pwd2":"As palavras-passe não coincidem","e_pwd_common":"Esta palavra-passe está entre as mais comuns: escolha outra","e_pwd_ctx":"A palavra-passe não deve conter o nome do produto nem do dispositivo","e_r8":"Modo R8 inválido","e_rate":"Demasiadas tentativas: aguarde um momento e tente novamente.","e_role":"Apenas para o instalador","e_rtc":"Relógio RTC não detetado: Sem rede indisponível","e_rtcsim":"Modo RTC inválido","e_seq":"Sequência das zonas inválida","e_sl_addr":"Endereço da antena inválido: um endereço IPv4, ou vazio para automático","e_sl_key":"Definição Starlink desconhecida","e_sl_val":"Valor fora do intervalo para esta definição Starlink","e_slot":"Programa inválido","e_slot_item":"Item de programa inválido","e_solo":"Indisponível em Sem rede","e_srv_busy":"O dispositivo está ocupado com outro pedido: tente de novo dentro de momentos","e_ssid":"Introduza o nome da rede","e_sta_key":"A palavra-passe da rede em uso não pode ser lida de novo, por isso uma tentativa falhada não poderia voltar a ela: nada foi alterado.","e_start":"Hora de início inválida","e_step":"Passo da configuração não reconhecido: recarregue a página","e_thr":"Limiar inválido ({lim_thr_lo}–{lim_thr_hi})","e_timeout":"O pedido expirou: tente novamente","e_tls_none":"Certificado ainda não pronto","e_too_big":"Pedido demasiado grande","e_trial":"Teste de rede em curso","e_tz":"Fuso horário inválido","e_units":"Sistema de unidades inválido","e_upd_id":"Componente desconhecido: recarregue a página","e_upd_nocfm":"Nada a confirmar: recarregue a página","e_upd_pol":"Modo não disponível nesta compilação","e_utf8":"Texto com codificação de caracteres inválida (não UTF-8): não guardado","e_wfb_pwd":"Palavra-passe da rede de reserva: {lim_wpw_lo} a {lim_wpw_hi} caracteres","e_wfb_same":"A rede de reserva deve ser diferente da rede principal","e_wind":"Limiar fora do intervalo (0 = desligado)","e_window_closed":"O tempo para configurar o gateway terminou: reinicie o gateway ou desligue e volte a ligar o cabo de rede 3 vezes seguidas, sem esperar mais de 20 segundos entre um passo e o seguinte, e tente de novo.","e_wpwd":"A palavra-passe Wi-Fi deve ter de {lim_wpw_lo} a {lim_wpw_hi} caracteres (vazia para redes abertas)","e_wxp":"Escolha a opção da página meteorológica","e_wzone":"Zona Wi-Fi não presente na lista do dispositivo","e_zone":"Zona inválida","empty":"Turno vazio","es_bgt":"Temperatura de globo","es_calc":"calculado","es_cap":"Condensador","es_co2":"CO₂","es_co2d":"CO₂ média 24 h","es_co2i":"CO₂ consola","es_co2id":"CO₂ consola média 24 h","es_cons":"Consola","es_depth":"Nível de água","es_dp":"Ponto de orvalho","es_g_air":"Qualidade do ar","es_g_bat":"Baterias","es_g_ch":"Canais extra","es_g_in":"Interior (gateway)","es_g_oth":"Outros sensores","es_g_out":"Exterior","es_g_rain":"Chuva","es_g_soil":"Solo e folhas","es_g_unk":"Outros campos","es_g_wind":"Vento","es_in_h":"Medidos pelo sensor do próprio gateway, no interior: apenas informativos, nunca usados no ajuste meteorológico.","es_leak":"Fuga de água","es_leak_n":"seco","es_leak_y":"fuga!","es_ltd":"Distância do raio","es_ltn":"Raios detetados","es_ltt":"Último raio","es_lux":"Iluminância","es_lw":"Molhamento foliar","es_no":"não","es_pm":"Partículas","es_pm25":"PM2.5","es_pm25d":"PM2.5 média 24 h","es_pmd":"Partículas média 24 h","es_r1":"Última hora","es_rd":"Hoje","es_re":"Evento","es_rm":"Mês","es_rnow":"A chover agora","es_rr":"Intensidade","es_rt":"Total","es_rw":"Semana","es_ry":"Ano","es_sec":"Condutividade do solo","es_sm":"Humidade do solo","es_st":"Temperatura do solo","es_tf":"Sensação térmica","es_uv":"Índice UV","es_vpd":"Défice de pressão de vapor","es_wbgt":"WBGT","es_wc":"Sensação térmica pelo vento","es_wd10":"Direção média 10 min","es_wg":"Rajada","es_wgx":"Rajada máxima de hoje","es_ws10":"Velocidade média 10 min","es_yes":"sim","every_n":"A cada","find":"Localizar dispositivo","find_ok":"LED e besouro ativos durante 10 s","from":"A partir de","fw":"Firmware","fw_cur":"Versão instalada","fw_err":"Falha na atualização: {err}","fwm_auto":"Automática","fwm_ntf":"Só avisar","fwm_off":"Desligada","fwn":"Atualização pela internet","fwn_av":"Versão {ver} disponível","fwn_avm":"Versão {ver} disponível (só instalação manual)","fwn_check":"Procurar atualizações","fwn_chk":"A verificar…","fwn_go":"Instalar {ver}","fwn_inst":"A instalar…","fwn_last":"Última verificação","fwn_notes":"Notas da versão","fwn_off":"Atualização pela internet desligada: nenhuma verificação.","fwn_ok":"Atualizado","fwn_rej_rb":"Versão {ver} disponível, descartada após uma atualização falhada","fwn_ver":"Atualização em verificação: aguarde cerca de um minuto.","g":"Dia","h":"h","h_man":"à mão (app web, HA)","h_met":"tempo","h_none":"Sem registos para este dia.","h_o10":"ignorada: zonas cheias","h_o11":"fechada: vento","h_o12":"saltada: vento","h_o13":"fechada: em pausa","h_o14":"saltada: salto do relógio","h_o2":"parada à mão","h_o3":"fechada: chuva","h_o4":"Fechar todas","h_o5":"limite manual","h_o6":"atualização de firmware","h_o7":"interrompida: reinício ou falta de energia","h_o8":"ignorada: chuva","h_o9":"ignorada: em pausa","h_part":"Histórico parcial: o dia estava cheio, os primeiros registos foram substituídos.","h_real":"regado de facto","h_res":"retomada","h_web":"app web","in_prog":"em curso","ip":"Endereço IP","lk_bans":"Endereços bloqueados","lk_e_cert_regen":"Certificado regenerado","lk_e_fail":"Palavra-passe errada","lk_e_lock":"Bloqueado","lk_e_logout":"Saída","lk_e_ok":"Acesso","lk_e_pwd_change":"Palavra-passe alterada","lk_e_refused":"Recusado durante o bloqueio","lk_e_unlock":"Desbloqueado","lk_fails":"Palavras-passe erradas desde o arranque","lk_nob":"Nenhum endereço bloqueado","lk_noev":"Ainda sem eventos","lk_t":"Tentativas de acesso","loading":"A carregar…","m_alt":"Altitude","m_batt":"Bateria do conjunto de sensores","m_batt_low":"fraca","m_batt_ok":"ok","m_cal":"Calibrar","m_data":"Dados","m_days":"{count} dias","m_eco":"Ecowitt","m_eco_none":"Não emparelhado","m_eco_rx":"Último envio","m_et0y":"ET0 de ontem","m_etr":"ET0 de referência (100 %)","m_etr_h":"Evapotranspiração diária para a qual as durações programadas estão certas: {ref} é um dia típico de verão. Calibrar obtém-na dos últimos dias, para que as durações de hoje continuem as programadas.","m_f":"Fator do relvado de referência","m_fao":"Completa","m_ha":"Home Assistant","m_harg":"Simples","m_hist":"Últimos dias","m_lat":"Latitude","m_lon":"Longitude","m_meth":"Adaptação das durações","m_none":"Nenhuma","m_o_d":"predefinida","m_o_h":"Home Assistant","m_o_m":"manual","m_o_p":"pressão da estação","m_o_t":"fuso horário","m_off":"Desligada","m_pa":"Pressão absoluta","m_pfx":"Prefixo da estação meteorológica (Home Assistant)","m_pr":"Pressão relativa","m_psl":"Pressão ao nível do mar","m_pt_beds":"Canteiros, flores, arbustos, sebes","m_pt_cool":"Relvado de clima temperado","m_pt_dry":"Mediterrânicas, baixo consumo","m_pt_none":"Não adaptar","m_pt_tree":"Árvores, pomar","m_pt_veg":"Horta","m_pt_warm":"Relvado de clima quente","m_q_fb":"estimados: {list}","m_q_missing":"dados insuficientes: durações inalteradas","m_r24":"Chuva últimas 24 h","m_rain_eco":"A pausa por chuva usa o gateway Ecowitt (cartão Tempo).","m_res":"Hoje","m_rh":"Humidade","m_rs":"Radiação solar","m_sh":"Abrigada da chuva","m_t":"Temperatura","m_u":"Vento","m_wx":"Abrigada do vento","min":"min","mixed":"Alterado por zona","mmax":"Rega manual máxima","moon":"Lua","moon_0":"Lua nova","moon_1":"Lua crescente","moon_2":"Quarto crescente","moon_3":"Crescente gibosa","moon_4":"Lua cheia","moon_5":"Minguante gibosa","moon_6":"Quarto minguante","moon_7":"Lua minguante","moon_il":"Iluminação lunar","msg_bk_giveup":"Não foi possível concluir o restauro: verifique as definições.","msg_bk_made":"Cópia de segurança criada.","msg_bk_omit":"Cópia criada sem {it}: não foi possível ler a sua palavra-passe. Um restauro mantém a do dispositivo.","msg_bk_part":"Restauro interrompido: só parte das definições foi escrita. Repita o restauro.","msg_bk_refused":"Restauro recusado, nada foi alterado: {it}.","msg_bk_restored":"Cópia de segurança restaurada.","msg_bk_skip":"Restauro: {n, plural, one {# valor não restaurado} other {# valores não restaurados}} ({sec}).","msg_eco_batt":"Um sensor da estação meteorológica indica bateria fraca.","msg_eco_batt_ok":"Baterias da estação meteorológica novamente em ordem após {min} min.","msg_eco_ip":"Endereço do gateway meteorológico {ip}: {why}.","msg_fw_available":"A versão de firmware {v} está disponível.","msg_fw_check_error":"Não foi possível ler o canal de atualizações: {err}.","msg_fw_check_refused":"Verificação de firmware a partir do Home Assistant recusada. {why}","msg_fw_error":"A atualização de firmware falhou: {err}.","msg_fw_install_refused":"Instalação de firmware recusada. {why}","msg_fw_installed":"Versão de firmware {v} instalada.","msg_fw_mode_refused":"Modo de atualização de firmware a partir do Home Assistant recusado. {why}","msg_fw_refused":"Carregamento de firmware a partir de {ip} recusado. {e}","msg_fw_rejected":"Versão de firmware {v} descartada: {why}.","msg_fw_rollback":"A versão de firmware {v} não arrancou: o dispositivo voltou à versão anterior.","msg_fw_unpublished":"O canal de atualizações ainda não publica nada para este dispositivo.","msg_fw_unsigned":"Firmware não assinado aceite a partir de {ip} (modo de programador).","msg_ha_buzzer_refused":"Definição do som de alarme a partir do Home Assistant recusada. {why}","msg_ha_calib_refused":"Calibração a partir do Home Assistant recusada. {why}","msg_ha_etr_refused":"ET0 de referência a partir do Home Assistant recusada. {why}","msg_ha_lost":"O Home Assistant está desligado.","msg_ha_lost_ok":"Home Assistant novamente ligado após {min} min.","msg_http_busy":"Porta {port}: {n} pedidos respondidos com “dispositivo ocupado” enquanto a outra porta tratava um pedido longo (como o envio de uma atualização).","msg_irr_aux_refused":"Comando Aux recusado. {why}","msg_irr_close_all":"Zona {z} fechada por “Fechar tudo” após {min} min.","msg_irr_daily":"Ontem: {runs, plural, one {# rega} other {# regas}}, {min} min, {skips} ignoradas.","msg_irr_interrupted":"Zona {z} interrompida após {min} min: o dispositivo reiniciou enquanto estava aberta.","msg_irr_limit_closed":"Zona {z} fechada após {min} min: limite da abertura manual atingido.","msg_irr_manual_full":"Zona {z} não aberta: demasiadas zonas já abertas.","msg_irr_never_runs":"Zona {z}, programa {s}: está ativo mas nunca pode começar. {why}","msg_irr_never_runs_ok":"Todos os programas ativos podem começar de novo (após {min} min).","msg_irr_ota_closed":"Zona {z} fechada após {min} min: atualização de firmware.","msg_irr_overlap":"Os programas abrem mais zonas em simultâneo do que o permitido: alguns inícios vão esperar ou ser ignorados.","msg_irr_overlap_ok":"Os programas já não abrem demasiadas zonas em simultâneo (após {min} min).","msg_irr_pause_closed":"Zona {z} fechada após {min} min: programas em pausa.","msg_irr_rain_closed":"Zona {z} fechada após {min} min: chuva acima do limiar.","msg_irr_rapid_ok":"Configuração rápida aplicada ao programa {s}: {n, plural, one {# zona} other {# zonas}}.","msg_irr_rapid_refused":"Configuração rápida do programa {s} recusada. {why}","msg_irr_set_slot":"Zona {z}, programa {s} definido.","msg_irr_set_slot_refused":"Zona {z}, programa {s} recusado. {why}","msg_irr_skip_full":"Zona {z}, programa {s} ignorado: demasiadas zonas já abertas.","msg_irr_skip_jump":"Zona {z}, programa {s} ignorado: o relógio saltou a hora de início.","msg_irr_skip_pause":"Zona {z}, programa {s} ignorado: programas em pausa.","msg_irr_skip_rain":"Zona {z}, programa {s} ignorado: chuva acima do limiar.","msg_irr_skip_wind":"Zona {z}, programa {s} ignorado: vento acima do limiar.","msg_irr_slot_refused":"Zona {z}, programa {s}: alteração de “{f}” recusada. {why}","msg_irr_wait_line":"Zona {z}, programa {s} em espera: começa quando outra zona fechar.","msg_irr_wind_closed":"Zona {z} fechada após {min} min: vento acima do limiar.","msg_irr_wind_ignore_refused":"Ignorar vento a partir do Home Assistant recusado. {why}","msg_irr_zone_done":"Zona {z} terminada após {min} min.","msg_irr_zone_open":"Zona {z} aberta ({src}).","msg_irr_zone_refused":"Zona {z} não aberta. {why}","msg_irr_zone_stop":"Zona {z} fechada à mão após {min} min.","msg_log_cleared":"Registo esvaziado pelo instalador: as mensagens anteriores foram apagadas.","msg_log_dropped":"{n} mensagens não puderam ser guardadas no registo: o histórico tem uma lacuna aqui.","msg_log_fmt":"Foi encontrado um registo num formato anterior (versão {v}), posto de parte: as mensagens anteriores não são mostradas.","msg_log_no_part":"Este dispositivo não tem espaço para o registo na sua memória: as mensagens perdem-se a cada reinício. Reinstale o firmware por cabo para corrigir.","msg_met_method_invalid":"Método de rega escrito a partir do Home Assistant recusado: inválido.","msg_met_over":"Limiar ultrapassado: {what}.","msg_met_prefix_invalid":"Prefixo meteorológico escrito a partir do Home Assistant recusado. {why}","msg_met_rain_bad":"O valor de chuva não é utilizável: o salto por chuva é ignorado.","msg_met_rain_bad_ok":"Valor de chuva novamente utilizável após {min} min.","msg_met_rain_invalid":"Entidade de chuva escrita a partir do Home Assistant recusada. {why}","msg_met_rain_old":"Dado de chuva em falta ou demasiado antigo: o salto por chuva é ignorado.","msg_met_rain_old_ok":"Dado de chuva restabelecido após {min} min.","msg_met_rain_unit":"A fonte de chuva tem uma unidade não aceite: o valor é ignorado.","msg_met_rain_unit_ok":"Unidade de chuva novamente aceite após {min} min.","msg_met_wind_old":"Dado de vento em falta ou demasiado antigo: a pausa por vento é ignorada.","msg_met_wind_old_ok":"Dado de vento restabelecido após {min} min.","msg_met_wxp_changed":"Acesso à página meteorológica alterado ({how}): {v}.","msg_net_addr_ko":"{if}: ligado, mas sem endereço: {why}.","msg_net_addr_ko_ok":"{if}: endereço recebido após {min} min.","msg_net_addr_lease":"O router deu ao dispositivo um novo endereço: {old} → {new}. As páginas abertas em {old} devem passar para {new} ou para o nome do dispositivo.","msg_net_ap_off":"Hotspot de recuperação fechado: {why}.","msg_net_ap_on":"Ponto de acesso de recuperação ligado: chega-se ao dispositivo ligando-se à sua própria rede Wi-Fi.","msg_net_ap_on_ok":"Ponto de acesso de recuperação desligado após {min} min.","msg_net_ap_why":"Hotspot de recuperação aberto: {why}.","msg_net_back":"De novo usando {to}.","msg_net_back_ko":"Regresso da rede de reserva recusado: {why}. O dispositivo fica na reserva.","msg_net_back_ok":"De volta à rede Wi-Fi principal a partir da reserva.","msg_net_eth_lost":"Cabo: sem ligação. Verificar o cabo de rede e a porta do switch ou do router.","msg_net_eth_lost_ok":"Cabo: ligação restabelecida após {min} min.","msg_net_failover":"A Internet passa agora usando {to} em vez de {from}.","msg_net_fallback":"Rede Wi-Fi principal inacessível: o dispositivo usa agora a rede Wi-Fi de reserva. Verificar o ponto de acesso da rede principal.","msg_net_fallback_ok":"De volta à rede Wi-Fi principal após {min} min na de reserva.","msg_net_inet_lost":"Internet não acessível usando {via}: {why}.","msg_net_inet_lost_ok":"Internet novamente acessível usando {via} após {min} min.","msg_net_link":"{if}: ligação {up}.","msg_net_lost":"Sem ligação de rede: nenhuma interface do dispositivo está ligada. Verificar se o router está ligado e se o cabo ou o sinal Wi-Fi chega ao dispositivo.","msg_net_lost_ok":"Ligação de rede restabelecida após {min} min.","msg_net_profile_ko":"As definições para {con} não foram guardadas: {why}. As anteriores continuam em uso.","msg_net_swap":"Redes Wi-Fi principal e de reserva trocadas.","msg_net_swap_fix":"Uma troca das redes Wi-Fi interrompida por um reinício foi concluída no arranque.","msg_net_swap_save_ko":"Não foi possível guardar a troca: nada mudou.","msg_net_swap_untried":"Redes Wi-Fi principal e de reserva trocadas sem teste: {why}.","msg_net_trial_cancel":"Alteração de rede cancelada: as definições anteriores voltaram a ser usadas.","msg_net_trial_inet":"As novas definições de rede ligam à rede local, mas a Internet não está acessível através delas. Verificar os endereços de gateway e DNS.","msg_net_trial_ko":"As novas definições de rede não ligaram: {why}. As anteriores voltaram a ser usadas.","msg_net_trial_ok":"Novas definições de rede confirmadas e em uso.","msg_net_trial_to":"As novas definições de rede não foram confirmadas a tempo: as anteriores voltaram a ser usadas. Para as manter, reabrir a página no novo endereço e confirmar antes de o tempo acabar.","msg_net_try":"{if}: ligação com {slot} em curso.","msg_net_try_ko":"{if}: ligação com {slot} falhada: {why} (código {rc}).","msg_net_try_rep":"{if}: ligação com {slot} ainda falhada após {n} tentativas: {why}.","msg_net_up":"{if}: ligação com {slot} estabelecida, endereço {how}.","msg_net_wfb_del":"Rede Wi-Fi de reserva removida: o dispositivo usa agora só a rede principal.","msg_net_wfb_set":"Rede Wi-Fi de reserva guardada: o dispositivo usa-a quando a principal está inacessível.","msg_ntf_test":"Mensagem de teste.","msg_sec_cert":"O certificado HTTPS foi regenerado.","msg_sec_key_new":"A chave HTTPS mudou: os navegadores voltarão a mostrar o aviso. Nova impressão digital: {fp}","msg_sec_lock":"Endereço {ip} bloqueado durante {s} s após palavras-passe erradas.","msg_sec_login_ko":"Palavra-passe errada a partir de {ip}.","msg_sec_login_ok":"Sessão iniciada como {role} a partir de {ip}.","msg_sec_login_unk":"Início de sessão recusado a partir de {ip}: a conta não existe.","msg_sec_logout":"Sessão terminada ({role}).","msg_sec_pwd":"A palavra-passe do instalador foi alterada.","msg_sec_pwd_rec":"A palavra-passe do instalador foi substituída através da janela de recuperação, a partir de {ip}.","msg_sec_rec_end":"Janela de recuperação fechada sem ter sido usada.","msg_sec_rec_open":"Janela de recuperação aberta ({how}): até fechar, pode definir-se uma nova palavra-passe do instalador a partir da rede local.","msg_sec_refused":"{n, plural, one {# pedido recusado} other {# pedidos recusados}} de {ip} durante o bloqueio.","msg_sec_save_ko":"Não foi possível guardar os endereços bloqueados: um reinício esquece os bloqueios recentes.","msg_sec_show":"Foi mostrado um segredo guardado ({what}), pedido a partir de {ip}.","msg_sec_unlock":"Bloqueio terminado: {ip}.","msg_sec_upwd":"A palavra-passe do utilizador foi alterada por: {role}.","msg_setup_wzone":"Regras Wi-Fi de {z} aplicadas: o rádio confirma-as.","msg_setup_wzone_ko":"Regras Wi-Fi de {z} não aplicadas: o rádio fica com as de {r}.","msg_sl_addr":"Endereço da antena Starlink: {how}.","msg_sl_al_dish_water":"Antena Starlink: água detetada na antena.","msg_sl_al_dish_water_ok":"Antena Starlink: água detetada na antena, terminado após {min} min.","msg_sl_al_install_pending":"Antena Starlink: atualização a aguardar instalação.","msg_sl_al_install_pending_ok":"Antena Starlink: atualização a aguardar instalação, terminado após {min} min.","msg_sl_al_is_heating":"Antena Starlink: a aquecer (derreter neve).","msg_sl_al_is_heating_ok":"Antena Starlink: a aquecer (derreter neve), terminado após {min} min.","msg_sl_al_low_motor_current":"Antena Starlink: corrente dos motores baixa.","msg_sl_al_low_motor_current_ok":"Antena Starlink: corrente dos motores baixa, terminado após {min} min.","msg_sl_al_lower_signal":"Antena Starlink: sinal mais baixo do que o previsto.","msg_sl_al_lower_signal_ok":"Antena Starlink: sinal mais baixo do que o previsto, terminado após {min} min.","msg_sl_al_mast_not_vertical":"Antena Starlink: mastro não vertical.","msg_sl_al_mast_not_vertical_ok":"Antena Starlink: mastro não vertical, terminado após {min} min.","msg_sl_al_motors_stuck":"Antena Starlink: motores bloqueados.","msg_sl_al_motors_stuck_ok":"Antena Starlink: motores bloqueados, terminado após {min} min.","msg_sl_al_no_eth_link":"Antena Starlink: sem ligação Ethernet.","msg_sl_al_no_eth_link_ok":"Antena Starlink: sem ligação Ethernet, terminado após {min} min.","msg_sl_al_obs_map_reset":"Antena Starlink: mapa de obstruções reiniciado.","msg_sl_al_obs_map_reset_ok":"Antena Starlink: mapa de obstruções reiniciado, terminado após {min} min.","msg_sl_al_obstructed":"Antena Starlink: vista do céu obstruída.","msg_sl_al_obstructed_ok":"Antena Starlink: vista do céu obstruída, terminado após {min} min.","msg_sl_al_power_save_idle":"Antena Starlink: em repouso (poupança de energia).","msg_sl_al_power_save_idle_ok":"Antena Starlink: em repouso (poupança de energia), terminado após {min} min.","msg_sl_al_psu_throttle":"Antena Starlink: fonte de alimentação abrandada pelo calor.","msg_sl_al_psu_throttle_ok":"Antena Starlink: fonte de alimentação abrandada pelo calor, terminado após {min} min.","msg_sl_al_router_water":"Antena Starlink: água detetada no router Starlink.","msg_sl_al_router_water_ok":"Antena Starlink: água detetada no router Starlink, terminado após {min} min.","msg_sl_al_slow_eth":"Antena Starlink: ligação Ethernet lenta.","msg_sl_al_slow_eth_100":"Antena Starlink: ligação Ethernet a 100 Mb/s.","msg_sl_al_slow_eth_100_ok":"Antena Starlink: ligação Ethernet a 100 Mb/s, terminado após {min} min.","msg_sl_al_slow_eth_ok":"Antena Starlink: ligação Ethernet lenta, terminado após {min} min.","msg_sl_al_telem_stale":"Antena Starlink: telemetria da antena desatualizada.","msg_sl_al_telem_stale_ok":"Antena Starlink: telemetria da antena desatualizada, terminado após {min} min.","msg_sl_al_thermal_shutdown":"Antena Starlink: desligada por sobreaquecimento.","msg_sl_al_thermal_shutdown_ok":"Antena Starlink: desligada por sobreaquecimento, terminado após {min} min.","msg_sl_al_thermal_throttle":"Antena Starlink: abrandada pelo calor.","msg_sl_al_thermal_throttle_ok":"Antena Starlink: abrandada pelo calor, terminado após {min} min.","msg_sl_al_unexpected_location":"Antena Starlink: localização inesperada.","msg_sl_al_unexpected_location_ok":"Antena Starlink: localização inesperada, terminado após {min} min.","msg_sl_al_upsu_port_slow":"Antena Starlink: porta de router da fonte lenta.","msg_sl_al_upsu_port_slow_ok":"Antena Starlink: porta de router da fonte lenta, terminado após {min} min.","msg_sl_cfg_ko":"Definição Starlink {k} não alterada ({e}).","msg_sl_cfg_ok":"Definição Starlink {k} alterada: {v}.","msg_sl_dis_account_disabled":"Serviço Starlink desativado: conta Starlink desativada.","msg_sl_dis_account_disabled_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_aviation":"Serviço Starlink desativado: limites aeronáuticos em vigor.","msg_sl_dis_aviation_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_blocked_area":"Serviço Starlink desativado: zona não servida.","msg_sl_dis_blocked_area_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_blocked_country":"Serviço Starlink desativado: país não servido.","msg_sl_dis_blocked_country_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_cell_disabled":"Serviço Starlink desativado: célula de serviço desativada.","msg_sl_dis_cell_disabled_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_in_ocean":"Serviço Starlink desativado: no mar sem plano marítimo.","msg_sl_dis_in_ocean_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_moving_too_fast":"Serviço Starlink desativado: em movimento demasiado rápido para o plano.","msg_sl_dis_moving_too_fast_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_no_active_account":"Serviço Starlink desativado: nenhuma conta Starlink ativa.","msg_sl_dis_no_active_account_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_other":"Serviço Starlink desativado: {c}.","msg_sl_dis_other_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_outside_home":"Serviço Starlink desativado: fora da região do plano.","msg_sl_dis_outside_home_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_overage_sandbox":"Serviço Starlink desativado: dados do plano esgotados.","msg_sl_dis_overage_sandbox_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_roam_restricted":"Serviço Starlink desativado: roaming não permitido pelo plano.","msg_sl_dis_roam_restricted_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_too_far":"Serviço Starlink desativado: demasiado longe do endereço do serviço.","msg_sl_dis_too_far_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_unknown_location":"Serviço Starlink desativado: posição desconhecida pela antena.","msg_sl_dis_unknown_location_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_dis_unsupported_version":"Serviço Starlink desativado: firmware da antena já não suportado.","msg_sl_dis_unsupported_version_ok":"Serviço Starlink ativo novamente após {min} min.","msg_sl_enum_unknown":"Campo Starlink {f}: valor desconhecido {n}.","msg_sl_field":"Campo Starlink {f} ausente neste firmware da antena: não exibido.","msg_sl_found":"Antena Starlink encontrada ({how}, através de {via}).","msg_sl_fw":"Firmware da antena Starlink {v}.","msg_sl_lost":"A antena Starlink não responde.","msg_sl_lost_ok":"A antena Starlink responde novamente após {min} min.","msg_sl_ob_na":"Este firmware da antena não envia o mapa do céu.","msg_sl_ob_nd":"A antena ainda não mapeou o céu.","msg_sl_ob_now":"A antena está obstruída neste momento.","msg_sl_ob_ns":"A antena envia o mapa do céu mas não os dados de obstrução.","msg_sl_ob_obs":"Há obstáculos a interromper a vista do céu da antena.","msg_sl_ob_ok":"A antena não vê obstáculos.","msg_sl_out_actuator":"Ligação Starlink em baixo: motores em movimento.","msg_sl_out_actuator_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_out_booting":"Ligação Starlink em baixo: arranque.","msg_sl_out_booting_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_out_cable_test":"Ligação Starlink em baixo: teste do cabo.","msg_sl_out_cable_test_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_out_inhibit_rf":"Ligação Starlink em baixo: rádio inibido.","msg_sl_out_inhibit_rf_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_out_no_downlink":"Ligação Starlink em baixo: sem ligação descendente.","msg_sl_out_no_downlink_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_out_no_pings":"Ligação Starlink em baixo: sem respostas da rede.","msg_sl_out_no_pings_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_out_no_sats":"Ligação Starlink em baixo: sem satélites.","msg_sl_out_no_sats_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_out_no_schedule":"Ligação Starlink em baixo: sem planeamento de satélites.","msg_sl_out_no_schedule_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_out_obstructed":"Ligação Starlink em baixo: obstrução.","msg_sl_out_obstructed_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_out_other":"Ligação Starlink em baixo: {c}.","msg_sl_out_other_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_out_sky_search":"Ligação Starlink em baixo: procura do céu.","msg_sl_out_sky_search_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_out_sleeping":"Ligação Starlink em baixo: repouso (poupança de energia).","msg_sl_out_sleeping_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_out_stowed":"Ligação Starlink em baixo: em repouso.","msg_sl_out_stowed_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_out_thermal_shutdown":"Ligação Starlink em baixo: sobreaquecimento.","msg_sl_out_thermal_shutdown_ok":"Ligação Starlink restabelecida após {min} min.","msg_sl_overage":"Velocidade Starlink limitada: dados além do plano.","msg_sl_overage_ok":"Limite de velocidade Starlink retirado após {min} min.","msg_sl_proto_ko":"Os campos da antena Starlink não podem ser lidos ({e}).","msg_sl_proto_ko_ok":"Os campos da antena Starlink são lidos novamente após {min} min.","msg_sl_proto_res":"Campos da antena Starlink lidos (API {v}).","msg_sl_pt_ccw":"Rode a antena {d}° no sentido anti-horário.","msg_sl_pt_conv":"A antena ainda está a afinar a sua orientação (incerteza {unc}°).","msg_sl_pt_cw":"Rode a antena {d}° no sentido horário.","msg_sl_pt_down":"Baixe o apontamento da antena {d}°.","msg_sl_pt_flat":"A antena está alinhada mas demasiado plana.","msg_sl_pt_flat2":"A antena está alinhada mas plana de forma crítica.","msg_sl_pt_move":"A antena está a mover-se com os seus motores.","msg_sl_pt_na":"Este firmware da antena não envia os dados de apontamento.","msg_sl_pt_nv":"A antena ainda não conhece a sua orientação ({est}).","msg_sl_pt_off":"A antena não está alinhada.","msg_sl_pt_ok":"A antena está alinhada.","msg_sl_pt_up":"Suba o apontamento da antena {d}°.","msg_sl_raw_trunc":"Dados brutos cortados em {kib} KiB: a antena enviou mais do que o gateway mostra.","msg_sl_reboot_soon":"A antena Starlink reinicia para uma atualização em {in} min: a ligação cai por alguns minutos.","msg_sl_reboot_soon_ok":"O reinício programado da antena Starlink terminou ({min} min).","msg_sl_selftest":"Autoteste da antena Starlink falhou ({c}).","msg_sl_selftest_ok":"Autoteste da antena Starlink aprovado novamente após {min} min.","msg_sl_sleep_soon":"A antena Starlink entra em repouso (poupança de energia) em {in} min: o gateway perde esta ligação.","msg_sl_sleep_soon_ok":"A janela de repouso da antena Starlink começou ou foi cancelada ({min} min).","msg_sl_stowed":"A antena Starlink está na posição de repouso: sem ligação.","msg_sl_stowed_ok":"A antena Starlink saiu da posição de repouso após {min} min.","msg_sl_upd_disabled":"Atualização da antena Starlink: atualizações desativadas.","msg_sl_upd_faulted":"Atualização da antena Starlink: atualização falhou.","msg_sl_upd_fetching":"Atualização da antena Starlink: a transferir.","msg_sl_upd_idle":"Atualização da antena Starlink: inativo.","msg_sl_upd_other":"Atualização da antena Starlink: {c}.","msg_sl_upd_post_check":"Atualização da antena Starlink: verificação posterior.","msg_sl_upd_pre_check":"Atualização da antena Starlink: verificação prévia.","msg_sl_upd_reboot_required":"Atualização da antena Starlink: reinício necessário.","msg_sl_upd_writing":"Atualização da antena Starlink: a instalar.","msg_sys_board_fault":"A placa não respondeu totalmente no arranque: algumas das suas funções podem não funcionar.","msg_sys_boot":"Dispositivo iniciado: {why} ({rr}).","msg_sys_boot_fault":"O dispositivo reiniciou após uma falha: {rr}.","msg_sys_clock_bad":"A data e a hora não são válidas.","msg_sys_clock_bad_ok":"Data e hora novamente válidas após {min} min.","msg_sys_devmode":"{on, plural, =0 {Modo de programador desligado} other {Modo de programador ligado}} a partir de {ip}.","msg_sys_https_ko":"A ligação segura (HTTPS) não pôde iniciar: o dispositivo está com pouca memória. A página continua a funcionar em http; o dispositivo continua a tentar sozinho. Um reinício em Sistema pode restabelecê-la mais cedo.","msg_sys_https_ko_ok":"A ligação segura (HTTPS) está de novo ativa (após {min} min).","msg_sys_pwd_rec_ko":"A palavra-passe de instalador NÃO foi substituída: o dispositivo não conseguiu guardar a recuperação. A palavra-passe antiga continua válida; abra novamente a janela de recuperação.","msg_sys_reset_ko":"A última reposição não apagou todas as definições guardadas. Repita a reposição antes de entregar o dispositivo.","msg_sys_save_ko":"Não foi possível escrever uma definição na memória do dispositivo: as alterações feitas desde então perdem-se no próximo reinício. Descarregue uma cópia de segurança e contacte o suporte se voltar a acontecer.","msg_sys_text_refused":"Texto escrito a partir do Home Assistant recusado e reposto. {why}","msg_sys_wiped":"As definições guardadas foram apagadas antes deste arranque: {how, plural, =1 {reposição da rede e da palavra-passe com o botão} =2 {reposição de fábrica com o botão} =3 {reposição de fábrica a partir da página} =5 {apagadas fora dos comandos do dispositivo (uma ferramenta de programação ou o sistema após uma falha da memória)} other {pertenciam a outro produto}}. Se ninguém o pediu, verifique quem tem acesso ao dispositivo e configure-o de novo.","msg_upd_run_left":"{by} deixou de fora {k}: a sua última verificação falhou.","msg_uplink_en":"{if} {on}.","msg_uplink_nolease":"O Wi-Fi vai primeiro, mas não tem endereço do seu router: o tráfego sai pelo cabo.","msg_uplink_nolease_ok":"O Wi-Fi tem de novo o seu endereço: o tráfego sai por ele (após {min} min).","msg_uplink_path":"O tráfego não sai por {exp} como a prioridade prevê, mas por {dev}: {why}.","msg_uplink_path_ko":"Há mais de uma verificação que o tráfego sai por {dev} em vez de {exp}: {why}. Verifica a prioridade das ligações e o router.","msg_uplink_path_ko_ok":"O tráfego volta a sair pela ligação prevista (após {min} min).","msg_uplink_path_ok":"O tráfego volta a sair pela ligação prevista (após {min} min).","msg_uplink_prio":"Prioridade de ligação: {mode}, primeiro {first}.","msg_uplink_refused":"Alteração de prioridade recusada: {why}.","mw_con_ap":"o ponto de acesso de recuperação","mw_con_eth":"o cabo","mw_con_sta":"a rede Wi-Fi principal","mw_con_wfb":"a rede Wi-Fi de reserva","mw_dev_none":"nenhuma interface","mw_e_check":"não confirmado pela releitura","mw_e_dish":"recusado pela antena","mw_e_gone":"a antena já não a oferece","mw_e_noans":"sem resposta","mw_e_parse":"resposta ilegível","mw_e_perm":"não suportado nesta versão","mw_e_refl":"a antena recusou o pedido do esquema","mw_e_unimpl":"pedido desconhecido para este firmware da antena","mw_err_confirm":"não foi possível confirmar a nova versão","mw_err_dl":"transferência falhada","mw_err_dns":"nome do servidor não encontrado (DNS)","mw_err_http":"erro do servidor","mw_err_img":"imagem inválida","mw_err_manifest":"informações de atualização inválidas","mw_err_md5":"soma de verificação incorreta","mw_err_mem":"memória livre insuficiente para iniciar a verificação","mw_err_net":"sem rede","mw_err_plat":"o dispositivo não conseguiu verificar nem iniciar a nova imagem","mw_err_power":"a alimentação das válvulas não desligou","mw_err_sig":"assinatura inválida","mw_err_timeout":"o servidor não respondeu a tempo","mw_err_tls":"falha na ligação segura","mw_exp_eth":"o cabo","mw_exp_wifi":"o Wi-Fi","mw_f_days":"dias","mw_f_dur":"duração","mw_f_enable":"ativo","mw_f_every_n":"intervalo em dias","mw_f_from":"primeiro dia","mw_f_mode":"modo","mw_f_start":"hora de início","mw_first_eth":"o cabo","mw_first_wifi":"o Wi-Fi","mw_from_ap":"o ponto de acesso de recuperação","mw_from_eth":"o cabo","mw_from_wifi":"o Wi-Fi","mw_how_auto":"automático","mw_how_boot":"botão BOOT","mw_how_btn":"botão","mw_how_cli":"consola","mw_how_dhcp":"recebido do router (DHCP)","mw_how_manual":"endereço definido pelo instalador","mw_how_page":"página de definições","mw_how_restore":"restauro de uma cópia de segurança","mw_how_static":"fixo (estático)","mw_how_wizard":"configuração inicial","mw_if_eth":"o cabo","mw_if_wifi":"o Wi-Fi","mw_ip_all":"todos os endereços","mw_k_defer":"adiamento de 3 dias das atualizações","mw_k_net.ssid":"a rede Wi-Fi principal","mw_k_net.wfb":"a rede Wi-Fi de reserva","mw_k_ps":"poupança de energia","mw_k_rb_hour":"hora de reinício para atualizações","mw_k_snow":"modo de derretimento de neve","mw_mode_auto":"automática","mw_mode_manual":"manual","mw_on_off":"desativado","mw_on_on":"ativado","mw_role_admin":"instalador","mw_role_user":"utilizador","mw_rr_brownout":"queda da tensão de alimentação","mw_rr_deepsleep":"despertar do repouso","mw_rr_ext":"pino de reset","mw_rr_int_wdt":"watchdog de interrupções","mw_rr_other":"outra causa","mw_rr_panic":"falha do firmware","mw_rr_poweron":"ligação","mw_rr_sw":"reinício por software","mw_rr_task_wdt":"watchdog de tarefas","mw_rr_wdt":"watchdog","mw_slot_fb":"a rede Wi-Fi de reserva","mw_slot_lan":"a rede por cabo","mw_slot_pri":"a rede Wi-Fi principal","mw_snow_ALWAYS_OFF":"sempre desligado","mw_snow_ALWAYS_ON":"sempre ligado","mw_snow_AUTO":"automático","mw_src_ha":"Home Assistant","mw_src_s1":"programa 1","mw_src_s2":"programa 2","mw_src_s3":"programa 3","mw_src_web":"à mão, a partir da página","mw_to_ap":"o ponto de acesso de recuperação","mw_to_eth":"o cabo","mw_to_wifi":"o Wi-Fi","mw_up_down":"ausente","mw_up_up":"ativa","mw_v_public":"página pública","mw_v_station":"apenas acesso de estação","mw_via_ap":"o ponto de acesso de recuperação","mw_via_eth":"o cabo","mw_via_lan":"a rede local","mw_via_wifi":"o Wi-Fi","mw_what_ap":"ponto de acesso","mw_what_hakey":"chave API","mw_what_rain":"chuva","mw_what_wfb":"Wi-Fi de reserva","mw_what_wifi":"Wi-Fi","mw_what_wind":"vento","mw_why_accepted":"aceite pelo instalador","mw_why_ap_stop":"desligado por um comando","mw_why_ap_time":"tempo esgotado","mw_why_ap_up":"o dispositivo está ligado à rede","mw_why_ap_user":"pedido pelo utilizador","mw_why_assoc":"o ponto de acesso recusou a ligação. Pode ter demasiados dispositivos ligados ou um filtro de dispositivos","mw_why_auth":"o ponto de acesso não concluiu o início de sessão. Verificar a palavra-passe; um sinal fraco dá a mesma falha","mw_why_dev":"ferramentas de programador","mw_why_dhcp":"o router não atribuiu um endereço. Verificar o serviço DHCP ou definir um endereço fixo","mw_why_factory":"reposição de fábrica","mw_why_force":"pedido mesmo assim após falhar a verificação da antiga rede principal","mw_why_gw":"o router não respondeu no endereço de gateway indicado","mw_why_gw_ko":"o router não responde. Verificar se está ligado ou as definições de endereço","mw_why_ha":"reinício a partir do Home Assistant","mw_why_img":"imagem inválida","mw_why_io":"não foi possível escrevê-las na memória","mw_why_load":"o sistema não as aceitou","mw_why_lost":"o ponto de acesso deixou de ser recebido. Verificar se está ligado e o sinal","mw_why_metric":"a rota predefinida da outra ligação tem a métrica mais baixa","mw_why_network":"definições de rede alteradas","mw_why_no_ap":"rede não encontrada. Verificar se o ponto de acesso está ligado e ao alcance, o nome da rede e se a rede está protegida como configurado","mw_why_no_cfg":"nenhuma rede configurada","mw_why_no_ext":"o router responde, a sua ligação à Internet não. Verificar o router ou a linha do fornecedor","mw_why_no_link":"o cabo não tem ligação. Verificar o cabo de rede e a porta do switch ou do router","mw_why_no_net":"nenhuma das redes configuradas está acessível","mw_why_nogw":"a ligação prevista não tem rota predefinida","mw_why_noroute":"o sistema não tem rota para a Internet","mw_why_offline":"o dispositivo não estava ligado","mw_why_other":"falha não classificada","mw_why_paired":"endereço fixado","mw_why_portal":"a rede pede o início de sessão numa página web antes de dar acesso à Internet","mw_why_power":"ligação","mw_why_prod":"destinada a outro produto","mw_why_product":"mudança de produto","mw_why_req":"reinício pedido","mw_why_restore":"restauro de uma cópia de segurança","mw_why_rule":"uma regra de encaminhamento envia o tráfego para outro lado","mw_why_sec":"a rede foi encontrada, mas a sua proteção não corresponde à configurada. Verificar as definições de segurança do ponto de acesso","mw_why_seen":"novo endereço em espera","mw_why_setup":"fim da configuração inicial","mw_why_sig":"assinatura inválida","mw_why_test":"a verificação das novas definições falhou","mw_why_unknown":"causa não registada","mw_why_update":"atualização de firmware","mw_why_user":"reinício pedido pelo utilizador","mw_why_weak":"a rede é recebida, mas o sinal é demasiado fraco. Aproximar o dispositivo ou o ponto de acesso","mw_why_wifi":"a rede Wi-Fi não foi alcançada","next":"Próximo início","next_day":"Dia seguinte","next_week":"Semana seguinte","no_irr":"Sem rega neste dia.","now_run":"A regar","ntp":"Servidores NTP","offline":"Dispositivo inacessível","ok":"OK","ovl":"Sobreposição","ovl_ban":"{count} zonas abertas ao mesmo tempo {from}–{to}: {zones}","pause":"Pausar programas","paused":"Programas em pausa","pick_date":"Escolher um dia","pick_day":"Escolha pelo menos um dia.","pick_zone":"Inclua pelo menos uma zona.","prev_day":"Dia anterior","prev_week":"Semana anterior","r":"Rápido","rain":"Chuva","rain_attr":"Atributo (opcional)","rain_badv":"Valor não numérico (entidade ou atributo errado?)","rain_ent":"Entidade de chuva das últimas 24 h (entity_id)","rain_old":"Valor com mais de 6 h: ignorado","rain_skip":"Salto por chuva","rain_thr":"Limiar","rainskip":"Inícios saltados por chuva","rainskip_nx":"Próximo início, zona abrigada: {zone}, {when}.","rainskip_sh":"As zonas abrigadas da chuva arrancam na mesma.","restart_b":"Reiniciar","rtc":"Relógio RTC","rtc_abs":"não detetado","rtc_bad":"presente, hora perdida (pilha?)","rtc_ok":"presente, hora válida","s":"Sistema","saved":"Guardado","sec":"Segurança","seq_hdr":"Zonas em sequência","signal":"Sinal","silence":"Silenciar alarme","slot":"Turno","st":"Estado","start":"Início","sunrise":"Nascer do sol","sunset":"Pôr do sol","time":"Data e hora","tls_crt":"Impressão digital do certificado (SHA-256)","tls_note":"O certificado é criado pelo próprio dispositivo, por isso os navegadores mostram um aviso na primeira vez. Antes de o aceitar, confirme que a impressão digital mostrada pelo navegador é igual a esta.","tls_spki":"Impressão digital da chave (SHA-256)","today":"hoje","turn_off_slot":"Desativar o turno {slot}","tz":"Fuso horário","un_i":"Imperiais","un_m":"Métricas","uni":"Em sequência rápida","units":"Unidades","up":"Subir","uptime":"Ligado há","vp":"Alimentação das válvulas","vp_off":"Sem tensão","vp_on":"Com tensão","w_dir":"Direção","w_gust":"Rajada","w_spd":"Velocidade","w_thr_g":"Limiar rajada","w_thr_u":"Limiar média (10 min)","wd_e":"E","wd_n":"N","wd_ne":"NE","wd_nw":"NO","wd_s":"S","wd_se":"SE","wd_sw":"SO","wd_w":"O","wfb_chip":"Wi-Fi de reserva","wifi":"Wi-Fi","wind_h":"Vento","wind_ign":"Ignorar vento","wind_ignd":"Vento ignorado até ao fim deste ciclo","wind_nosrc":"Sem fonte meteorológica: escolha-a no cartão Tempo","wind_over_nx":"Vento acima do limiar: os próximos inícios programados esperam que baixe.","wp":"Pausa por vento","wp_res":"Retoma prevista às {time} (daqui a {dur}), após 10 min abaixo dos limiares","wp_skip":"Se o vento continuar forte, o resto do ciclo é saltado às {time}, no fim da janela","wp_win":"janela até às {time}","wp_zs":"Em pausa: {list}","ws_now":"Hora do telemóvel","ww":"À espera que o vento baixe","ww_zs":"Em espera: {list}","wx":"Tempo","wx_24":"24 h","wx_7":"7 dias","wx_c":"Coeficientes","wx_c_off":"Adaptação das durações desligada: nenhum coeficiente calculado. Ativa-se em Sistema → Tempo.","wx_g":"Gráficos","wx_s":"Sensores","wxp_0":"Só acesso à estação","wxp_0h":"Sem iniciar sessão vê-se apenas a página de acesso.","wxp_nosrc":"Nenhuma fonte meteorológica definida: a página pública ainda não é mostrada.","x_all_zones":"Todas as zonas","x_bad_ent":"ID de entidade como sensor.rain_today","x_close_q":"Fechar todas as válvulas?","x_closed":"Fechada","x_d":"d","x_device":"Dispositivo","x_diag":"Diagnóstico","x_down":"Mover para baixo","x_eco_none":"Todos os campos do último envio já estão em Sensores","x_eco_pair":"Emparelhamento","x_end":"termina","x_ev_all":"Mostrar todos","x_ev_end":"{zone}: terminada","x_ev_less":"Mostrar menos","x_ev_none":"Nenhum evento nas últimas 48 horas","x_ev_run":"{zone}: iniciada, {min} min","x_ev_set1":"Slot {slots} gravado em {count, plural, one {# zona} other {# zonas}}","x_ev_setn":"Slots {slots} gravados em {count, plural, one {# zona} other {# zonas}}","x_feed_stale":"A estação meteorológica não atualiza","x_feed_unpaired":"Estação meteorológica não emparelhada","x_full_day":"Dia inteiro","x_fwm":"Atualizações de firmware","x_fwsrc":"Origem das atualizações","x_irrigation":"Rega","x_log":"Eventos","x_man_open":"Abertura manual","x_no":"Não","x_no_dev":"Nenhum dispositivo Irry encontrado no Home Assistant.","x_no_svc":"Ações Irry não encontradas: atualize o firmware do dispositivo e recarregue a integração ESPHome","x_open":"Aberta","x_ovl_pos":"{count, plural, one {# possível sobreposição} other {# possíveis sobreposições}} (durações programadas)","x_ovl_poss":"Possível sobreposição","x_ovl_sum":"{count, plural, one {# sobreposição} other {# sobreposições}}, até {max} zonas ao mesmo tempo","x_ovl_today":"{count} com as durações de hoje","x_planned":"Programado","x_position":"Posição em uso","x_pressure":"Pressão","x_problems":"Problemas","x_pt":"Cultura","x_rain_daily":"Chuva diária","x_rain_day":"chuva {rain} {u}","x_rain_unit":"a unidade do valor não é mm: valor ignorado","x_restart_q":"Reiniciar o dispositivo?","x_saving":"A guardar…","x_sec_ev":"Último evento de segurança","x_sec_for":"{ip} durante {d}","x_sec_list":"Bloqueados até","x_sec_lock":"Bloqueio de acesso","x_sec_until":"{ip} até às {t}","x_station":"Estação","x_sun":"Sol","x_tab_now":"Atual","x_tail":"Continua do dia anterior","x_today_est":"≈ {min} min hoje","x_tsrc":"Origem da hora","x_tvalid":"Hora válida","x_un_auto":"Automáticas (fuso horário)","x_unav":"Indisponível","x_wd_collecting":"A recolher dados meteorológicos","x_wd_ene":"ENE","x_wd_ese":"ESE","x_wd_fallback":"Dados meteorológicos parciais: valores de recurso em uso","x_wd_missing":"Dados meteorológicos em falta","x_wd_nne":"NNE","x_wd_nnw":"NNO","x_wd_sse":"SSE","x_wd_ssw":"SSO","x_wd_wnw":"ONO","x_wd_wsw":"OSO","x_wdata":"Dados meteorológicos","x_why_hist":"mantenha premido para o histórico","x_why_noalarm":"Nenhum alarme ativo","x_why_nozone":"Nenhuma zona aberta","x_wifi_fb":"Ligado ao Wi-Fi de reserva","x_wifi_pri":"Principal","x_wind_over":"Vento acima do limite","x_wind_res":"Retoma após o vento","x_wsrc":"Fonte meteorológica","x_yes":"Sim","x_zf":"Fator da zona","x_zname":"Nome da zona","x_zone_n":"Zona {n}","x_zoom":"Só as horas de rega","z_off":"Sem programa","zones":"Zonas"}}

// Minutes of the civil day (24 h of 60 min, a definition: the firmware's IT7 timeval.h MIN_PER_DAY): slot times and
// the day bar wrap at it. The strategy runs in Home Assistant and cannot read the firmware's headers.
// Minutes of an hour and seconds of a minute (definitions, the firmware's timeval.h MIN_PER_H and S_PER_MIN): the
// history gives durations in seconds, the day bar is in minutes and its range snaps to whole hours.
const MIN_PER_H = 60;
const S_PER_MIN = 60;
const MIN_PER_DAY = 24 * MIN_PER_H;
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const MODES = ['week', 'even', 'odd', 'every']; // order of the "Days Mode" select options
const BAD = ['unknown', 'unavailable', ''];
const K = (k) => k; // marks a text key for build.py where t() is called later
// Select options (English, stable for automations and backups) -> text keys.
// Irrigation Method select: its options, as the device publishes them.
const METH = { None: K('m_off'), Hargreaves: K('m_harg'), 'FAO-56': K('m_fao') },
  METH_NONE = 'None';
const OPT = {
  method: METH,
  plant: {
    'Cool-season lawn': K('m_pt_cool'),
    'Warm-season lawn': K('m_pt_warm'),
    'Beds, shrubs, hedges': K('m_pt_beds'),
    'Vegetable garden': K('m_pt_veg'),
    'Trees, orchard': K('m_pt_tree'),
    'Mediterranean, low water': K('m_pt_dry'),
    'Not adapted': K('m_pt_none'),
  },
  aux: { On: K('aux_m_on'), Off: K('aux_m_off'), Last: K('aux_m_last'), Sync: K('aux_m_sync') },
  fwm: { Off: K('fwm_off'), Notify: K('fwm_ntf'), Auto: K('fwm_auto') },
  units: { Auto: K('x_un_auto'), Metric: K('un_m'), Imperial: K('un_i') },
  buz: { Off: K('buz_off'), On: K('buz_on'), 'Quiet Hours': K('buz_q') },
};
// Text sensor states -> text keys.
const STATE = {
  method: METH,
  wdata: {
    off: K('m_off'),
    missing: K('x_wd_missing'),
    collecting: K('x_wd_collecting'),
    fallback: K('x_wd_fallback'),
    ok: K('ok'),
  },
  feed: { none: K('m_none'), unpaired: K('m_eco_none'), stale: K('x_feed_stale'), ok: K('ok') },
  wpause: { off: K('m_none'), waiting: K('ww'), paused: K('wp') },
  tsrc: { NTP: K('ntp'), RTC: K('rtc'), PHONE: K('ws_now') },
  wifi: { primary: K('x_wifi_pri'), fallback: K('wfb_chip'), none: K('m_none') },
  rtc: { absent: K('rtc_abs'), valid: K('rtc_ok'), invalid: K('rtc_bad') },
  pos: {
    manual: K('m_o_m'),
    home_assistant: K('m_o_h'),
    time_zone: K('m_o_t'),
    pressure: K('m_o_p'),
    default: K('m_o_d'),
  },
  // Moon Phase: the HA moon integration states (src/astro.h moon_word)
  moon: {
    new_moon: K('moon_0'),
    waxing_crescent: K('moon_1'),
    first_quarter: K('moon_2'),
    waxing_gibbous: K('moon_3'),
    full_moon: K('moon_4'),
    waning_gibbous: K('moon_5'),
    last_quarter: K('moon_6'),
    waning_crescent: K('moon_7'),
  },
};
const WD = [
  K('wd_n'),
  K('x_wd_nne'),
  K('wd_ne'),
  K('x_wd_ene'),
  K('wd_e'),
  K('x_wd_ese'),
  K('wd_se'),
  K('x_wd_sse'),
  K('wd_s'),
  K('x_wd_ssw'),
  K('wd_sw'),
  K('x_wd_wsw'),
  K('wd_w'),
  K('x_wd_wnw'),
  K('wd_nw'),
  K('x_wd_nnw'),
];
const WD_KEYS = [
  'n',
  'nne',
  'ne',
  'ene',
  'e',
  'ese',
  'se',
  'sse',
  's',
  'ssw',
  'sw',
  'wsw',
  'w',
  'wnw',
  'nw',
  'nnw',
];

function lang(hass, cfg) {
  const l = (
    (cfg && cfg.language) ||
    (hass.locale && hass.locale.language) ||
    hass.language ||
    'en'
  ).slice(0, 2);
  return I18N[l] ? l : 'en';
}
const TR = {};
function tr(l) {
  return TR[l] || (TR[l] = mkTr(l));
}
function mkTr(l) {
  const L = I18N[l] || I18N.en;
  const pr = new Intl.PluralRules(l);
  // Same message format as the device UI: {name} and {count, plural, one {# zone} other {# zones}}.
  return (k, p = {}) =>
    String(L[k] ?? I18N.en[k] ?? k)
      .replace(/\{(\w+), plural,((?:[^{}]|\{[^{}]*\})*)\}/g, (m, n, body) => {
        const f = {};
        body.replace(/(\w+)\s*\{([^{}]*)\}/g, (x, c, s) => {
          f[c] = s;
        });
        return (f[pr.select(+p[n])] ?? f.other ?? '').replace(/#/g, p[n]);
      })
      .replace(/\{(\w+)\}/g, (m, n) => (n in p ? p[n] : m));
}
// HA slugify of an entity name: "Wi-Fi Signal" -> wi_fi_signal, "Zone 1 S1 1-Mon" -> zone_1_s1_1_mon.
const slug = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

// The Irry device(s): manufacturer from ESPHome project.name "Irry.<model>".
function irryDevices(hass) {
  return Object.values(hass.devices || {}).filter((d) => d.manufacturer === 'Irry');
}
function pickDevice(hass, want) {
  const ds = irryDevices(hass);
  if (!want) return ds[0] || null;
  return ds.find((d) => d.id === want || d.name === want || d.name_by_user === want) || null;
}

// Entity index of one device, rebuilt only when the registry changes (every card asks on every state change).
const IDX = new WeakMap();
function index(hass, dev) {
  const reg = hass.entities || IDX;
  let per = IDX.get(reg);
  if (!per) IDX.set(reg, (per = {}));
  if (per[dev.id]) return per[dev.id];
  const ents = Object.values(hass.entities || {}).filter((e) => e.device_id === dev.id);
  const byName = {};
  for (const e of ents) if (e.name) (byName[slug(e.name)] ||= []).push(e.entity_id);
  const cache = {};
  // Entity renamed in HA: the entity_id keeps the original suffix; the shortest match wins
  // ("irrigation_factor" also ends "zone_1_irrigation_factor"). Two entities with the same name (one renamed
  // like another): the one whose entity_id suffix is the key, else the suffix rule over all entities.
  const bySuffix = (ids, k) => {
    const c = ids
      .filter((i) => i.split('.')[1] === k || i.endsWith('_' + k))
      .sort((a, b) => a.length - b.length);
    return c.length && (c.length === 1 || c[0].length < c[1].length) ? c[0] : null;
  };
  const E = (k) => {
    if (k in cache) return cache[k];
    const n = byName[k] || [];
    const id =
      n.length === 1
        ? n[0]
        : (n.length && bySuffix(n, k)) ||
          bySuffix(
            ents.map((e) => e.entity_id),
            k,
          );
    return (cache[k] = id || null);
  };
  return (per[dev.id] = { E });
}

// Imperial where the US customary system is in daily use, for Units = Auto. A copy of the firmware rule
// (tz_imperial, src/statuscore.h; /irr/status "uni"): the strategy has no entity with the resolved system, so
// the copy stays until the firmware publishes one. Kept equal by a parity test on shared time zone cases.
const IMPZ =
  /^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Juneau|Sitka|Nome|Yakutat|Metlakatla|Adak|Boise|Detroit|Menominee|Indiana\/|Kentucky\/|North_Dakota\/)|Pacific\/Honolulu|US\/|Africa\/Monrovia|Asia\/(Yangon|Rangoon))/;

// Model of one device: entity lookup E(key), states, zones, labels, units, action names.
// l: language of the texts (an unnamed zone is "Zone N" in it), default the HA user language.
// One model per hass.states reference (HA replaces the object on every state change) and device / language.
const MODEL = new WeakMap();
function irryModel(hass, want, l) {
  const st0 = hass.states || {};
  let per = MODEL.get(st0);
  if (!per) MODEL.set(st0, (per = new Map()));
  const key = `${want || ''}|${l || ''}`,
    x = per.get(key);
  if (
    x &&
    x.e === hass.entities &&
    x.d === hass.devices &&
    x.s === hass.services &&
    x.c === hass.config &&
    x.lo === hass.locale
  ) {
    if (x.m) x.m.h = hass;
    return x.m;
  }
  const m = mkModel(hass, want, l);
  per.set(key, {
    m,
    e: hass.entities,
    d: hass.devices,
    s: hass.services,
    c: hass.config,
    lo: hass.locale,
  });
  return m;
}
function mkModel(hass, want, l) {
  const dev = pickDevice(hass, want);
  if (!dev) return null;
  const { E } = index(hass, dev);
  const so = (k) => {
    const id = E(k);
    return id ? hass.states[id] : undefined;
  };
  const st = (k) => {
    const s = so(k);
    return s ? s.state : undefined;
  };
  // R8 Mode (family A): zone 7 and Aux share the output; the entities of the mode not chosen exist but are inert,
  // so they are left out everywhere, as the device UI does. No R8 Mode entity, or no valid state: show both. A device
  // without the Aux output (Irry Weather publishes no Aux entity) has no Aux anywhere.
  const r8 = st('r8_mode'),
    z7 = r8 !== 'Aux',
    aux = !!E('aux') && r8 !== 'Zone 7';
  const zones = [];
  for (let n = 1; n <= 8; n++) if (E(`zone_${n}_manual`) && (n !== 7 || z7)) zones.push(n);
  const zt = tr(l || lang(hass));
  const label = (n) => {
    const v = st(`zone_${n}_label`);
    return v && !BAD.includes(v) ? v : zt('x_zone_n', { n });
  };
  const un = st('units'),
    tz = devTz(hass, st);
  const imp = un === 'Imperial' || (un !== 'Metric' && IMPZ.test(tz || ''));
  const node = nodeOf(hass, dev),
    sv = (hass.services && hass.services.esphome) || {};
  const action = (act) => (node && sv[`${node}_${act}`] ? `${node}_${act}` : null);
  return { h: hass, dev, E, so, st, zones, label, imp, tz, node, action, aux };
}

// Device time zone: the "Time Zone" sensor when it is an IANA name (the firmware publishes a POSIX string when no
// name is set, which Intl rejects), else the HA one; undefined = the browser zone.
const TZOK = new Map();
function tzValid(z) {
  if (!z || typeof z !== 'string') return false;
  if (!TZOK.has(z)) {
    let ok = true;
    try {
      new Intl.DateTimeFormat('en', { timeZone: z });
    } catch (e) {
      ok = false;
    }
    TZOK.set(z, ok);
  }
  return TZOK.get(z);
}
function devTz(hass, st) {
  const z = st && st('time_zone'),
    hz = hass && hass.config && hass.config.time_zone;
  return tzValid(z) ? z : tzValid(hz) ? hz : undefined;
}
// Time zone of a model, or of HA for a bare hass.
const tzOf = (x) => (x && x.dev ? x.tz : devTz(x));

// ESPHome names a device action "<node name, - as _>_<action>" (build_service_name of the HA esphome integration),
// while the HA device keeps the friendly name. The node of each Irry device (a prefix with the get action, the one
// every Irry product has: Irry Weather has no rapid nor set_slot) is found by, in order: the host of its web UI in
// configuration_url ("http://it7ws-8dee48.local"), its registry name when it is a node name, the MAC suffix of the
// default node name, and last by exclusion (one device and one node left). Still ambiguous: no action, never the action of another device.
const NODES = new WeakMap();
function nodeOf(hass, dev) {
  const sv = (hass.services && hass.services.esphome) || {},
    dv = hass.devices || {};
  let per = NODES.get(sv);
  if (!per) NODES.set(sv, (per = new WeakMap()));
  let map = per.get(dv);
  if (!map) per.set(dv, (map = assignNodes(hass)));
  return map[dev.id] || null;
}
function assignNodes(hass) {
  const sv = Object.keys((hass.services && hass.services.esphome) || {});
  const GET = '_get'; // action suffix of the get action (packages/common.yaml)
  const free = new Set(sv.filter((s) => s.endsWith(GET)).map((s) => s.slice(0, -GET.length)));
  const asNode = (s) =>
    /^[a-z0-9][a-z0-9-]*$/.test(s || '') && !/^\d+(-\d+)*$/.test(s) ? s.replace(/-/g, '_') : null;
  const rules = [
    (d) => {
      try {
        return asNode(new URL(d.configuration_url).hostname.replace(/\.local\.?$/, ''));
      } catch (e) {
        return null;
      }
    },
    (d) => asNode(d.name),
    (d) => {
      const mac = ((d.connections || []).find((c) => c[0] === 'mac') || [])[1];
      const m6 = mac ? mac.replace(/:/g, '').slice(-6).toLowerCase() : '';
      const c = m6 ? [...free].filter((p) => p.endsWith('_' + m6) || p.endsWith(m6)) : [];
      return c.length === 1 ? c[0] : null;
    },
  ];
  const out = {};
  let left = irryDevices(hass);
  for (const rule of rules) {
    left = left.filter((d) => {
      const p = rule(d);
      if (!p || !free.has(p)) return true;
      out[d.id] = p;
      free.delete(p);
      return false;
    });
  }
  if (left.length === 1 && free.size === 1) out[left[0].id] = [...free][0];
  return out;
}

// ---------------------------------------------------------------- values in the device words and units
// HA unit -> [quantity, to base (°C, m/s, hPa, mm, mm/h), from base]
const id1 = (v) => v;
const UNIT = {
  '°C': ['t', id1, id1],
  '°F': ['t', (v) => (v - 32) / 1.8, (v) => v * 1.8 + 32],
  K: ['t', (v) => v - 273.15, (v) => v + 273.15],
  'm/s': ['w', id1, id1],
  'km/h': ['w', (v) => v / 3.6, (v) => v * 3.6],
  mph: ['w', (v) => v / 2.236936, (v) => v * 2.236936],
  kn: ['w', (v) => v / 1.943844, (v) => v * 1.943844],
  'ft/s': ['w', (v) => v * 0.3048, (v) => v / 0.3048],
  hPa: ['p', id1, id1],
  mbar: ['p', id1, id1],
  Pa: ['p', (v) => v / 100, (v) => v * 100],
  kPa: ['p', (v) => v * 10, (v) => v / 10],
  inHg: ['p', (v) => v / 0.02953, (v) => v * 0.02953],
  mmHg: ['p', (v) => v * 1.333224, (v) => v / 1.333224],
  psi: ['p', (v) => v * 68.94757, (v) => v / 68.94757],
  mm: ['r', id1, id1],
  cm: ['r', (v) => v * 10, (v) => v / 10],
  in: ['r', (v) => v * 25.4, (v) => v / 25.4],
  'mm/h': ['rr', id1, id1],
  'in/h': ['rr', (v) => v * 25.4, (v) => v / 25.4],
  m: ['h', id1, id1],
  ft: ['h', (v) => v * 0.3048, (v) => v / 0.3048],
  km: ['k', id1, id1],
  mi: ['k', (v) => v * 1.609344, (v) => v / 1.609344],
};
// Device units per quantity: [metric, imperial] = [unit, decimals]
const DEV = {
  t: [
    ['°C', 1],
    ['°F', 1],
  ],
  w: [
    ['km/h', 1],
    ['mph', 1],
  ],
  p: [
    ['hPa', 1],
    ['inHg', 2],
  ],
  r: [
    ['mm', 1],
    ['in', 2],
  ],
  rr: [
    ['mm/h', 1],
    ['in/h', 2],
  ],
  h: [
    ['m', 0],
    ['ft', 0],
  ],
  k: [
    ['km', 0],
    ['mi', 0],
  ],
};
// Intl formatters are costly to build and asked for on every repaint: one per language and options.
const FMT = new Map();
function dtf(l, o) {
  const k = `${l}|${JSON.stringify(o)}`;
  let f = FMT.get(k);
  if (!f) FMT.set(k, (f = new Intl.DateTimeFormat(l, o)));
  return f;
}
const nf = (v, d, l) => {
  const k = `n|${l}|${d}`;
  let f = FMT.get(k);
  if (!f)
    FMT.set(
      k,
      (f = new Intl.NumberFormat(l, { minimumFractionDigits: d, maximumFractionDigits: d })),
    );
  return f.format(v);
};
// Value in the device unit: [value, unit, decimals], or null when the unit is not one of ours.
function devValue(v, unit, imp) {
  const x = UNIT[unit];
  if (!x || isNaN(v)) return null;
  const [u, d] = DEV[x[0]][imp ? 1 : 0];
  return [UNIT[u][2](x[1](v)), u, d];
}
// Device-unit value back to the entity unit (number entities keep the firmware unit).
function toUnit(v, from, to) {
  return UNIT[to][2](UNIT[from][1](v));
}

function fmtTime(iso, c) {
  const d = new Date(iso);
  if (isNaN(d)) return '-';
  const tz = c.m ? c.m.tz : devTz(c.h);
  const z = tz ? { timeZone: tz } : {};
  const o = { hour: '2-digit', minute: '2-digit', ...z };
  const day = (x) => dtf('en-CA', z).format(x);
  if (day(d) !== day(new Date()))
    Object.assign(o, { weekday: 'short', day: 'numeric', month: 'short' });
  return dtf(c.l, o).format(d);
}
function dayNames(l, w = 'short') {
  const f = dtf(l, { weekday: w });
  return DAYS.map((d, i) => f.format(new Date(2026, 10, 2 + i))); // 2026-11-02 is a Monday
}
const dateText = (l, y, mo, d) =>
  dtf(l, { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(+y, mo - 1, +d));
// Same helpers as the device UI: minutes -> HH:MM, a duration in minutes, an age in seconds.
const hm = (x) => {
  x = ((x % MIN_PER_DAY) + MIN_PER_DAY) % MIN_PER_DAY;
  return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
};
const fmin = (t, x) =>
  x < 60
    ? `${x} ${t('min')}`
    : `${Math.floor(x / 60)} ${t('h')}${x % 60 ? ` ${x % 60} ${t('min')}` : ''}`;
const ago = (s, t) =>
  s == null
    ? '-'
    : s < 90
      ? `${s} s`
      : s < 5400
        ? `${Math.round(s / 60)} min`
        : s < 172800
          ? `${Math.round(s / 3600)} h`
          : `${Math.round(s / 86400)} ${t ? t('x_d') : 'd'}`;
// Duration in seconds as "1 h 32 min" or "3 d 4 h" (uptime).
const fdur = (t, s) =>
  s < 3600
    ? `${Math.floor(s / 60)} ${t('min')}`
    : s < 86400
      ? `${Math.floor(s / 3600)} ${t('h')} ${Math.floor((s % 3600) / 60)} ${t('min')}`
      : `${Math.floor(s / 86400)} ${t('x_d')} ${Math.floor((s % 86400) / 3600)} ${t('h')}`;
// Absolute time and, in brackets, how long ago.
const tsAgo = (iso, c) => {
  const d = new Date(iso);
  return isNaN(d)
    ? '-'
    : `${fmtTime(iso, c)} (${ago(Math.max(0, Math.round((Date.now() - d) / 1000)), c.t)})`;
};

// ---------------------------------------------------------------- device days (as the device UI and it7::runs_on)
// Day number = days since 1970-01-01 (local date written as UTC); weekday index (Mon = 0) = (dn + 3) % 7.
const dnOf = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5;
const isoOf = (dn) => new Date(dn * 864e5).toISOString().slice(0, 10);
const domOf = (dn) => new Date(dn * 864e5).getUTCDate();
// Days mode: 0 weekdays (mask m), 1 even, 2 odd (the 31st skipped), 3 every n days from day a.
const runs = (s, dn) =>
  s.dm === 1
    ? domOf(dn) % 2 === 0
    : s.dm === 2
      ? domOf(dn) % 2 === 1 && domOf(dn) !== 31
      : s.dm === 3
        ? dn >= s.a && (dn - s.a) % s.n === 0
        : !!s.m[(dn + 3) % 7];
// Slots of every zone in the device shape: [{ n, s: [{ t, d, e, m[7], dm, n, a }] }].
function devSlots(m) {
  return m.zones.map((z) => ({
    z,
    s: [1, 2, 3].map((k) => {
      const v = slotFrom(m, z, k),
        [hh, mm] = v.start.split(':');
      return {
        t: +hh * 60 + +mm,
        d: v.duration,
        e: v.enabled ? 1 : 0,
        m: DAYS.map((d) => (v.days.includes(d) ? 1 : 0)),
        dm: Math.max(0, MODES.indexOf(v.mode)),
        n: Math.max(1, v.every_n),
        a: v.from ? dnOf(v.from) : 0,
      };
    }),
  }));
}
// Today on the device clock: { dn, m (minute of the day) }. x: a model (its time zone, see devTz) or hass (HA zone).
function devToday(x, now = new Date()) {
  const o = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  };
  const tz = tzOf(x),
    f = dtf('en-CA', tz ? { ...o, timeZone: tz } : o);
  const p = {};
  f.formatToParts(now).forEach((x) => {
    p[x.type] = x.value;
  });
  return {
    dn: Date.UTC(+p.year, +p.month - 1, +p.day) / 864e5,
    m: (+p.hour % 24) * 60 + +p.minute,
  };
}
// Windows of day dn with two or more zones open: { a, b, zs } (minutes a..b, zone indexes); the tail after midnight
// counts on the next day; two slots of the same zone do not count.
function ovDay(Z, dn) {
  const a = new Uint8Array(MIN_PER_DAY);
  Z.forEach((zn, z) =>
    zn.s.forEach((s) => {
      if (!s.e || !s.d) return;
      if (runs(s, dn)) for (let x = s.t; x < Math.min(s.t + s.d, MIN_PER_DAY); x++) a[x] |= 1 << z;
      if (s.t + s.d > MIN_PER_DAY && runs(s, dn - 1))
        for (let x = 0; x < s.t + s.d - MIN_PER_DAY; x++) a[x] |= 1 << z;
    }),
  );
  return ovWin(a);
}
// Overlap windows of the bars as drawn (history and today's adapted plan).
function ovBars(rows) {
  const a = new Uint8Array(MIN_PER_DAY);
  rows.forEach((r) =>
    r.bars.forEach((b) => {
      for (let x = Math.round(b.a); x < Math.min(Math.round(b.b), MIN_PER_DAY); x++) a[x] |= 1 << r.zi;
    }),
  );
  return ovWin(a);
}
// Windows of a minute mask (bit z = zone index z open) with two or more zones open.
function ovWin(a) {
  const w = [];
  for (let x = 0; x < MIN_PER_DAY;) {
    const b0 = a[x];
    if (!(b0 & (b0 - 1))) {
      x++;
      continue;
    }
    let y = x;
    while (y < MIN_PER_DAY && a[y] === b0) y++;
    w.push({ a: x, b: y, zs: [0, 1, 2, 3, 4, 5, 6, 7].filter((z) => (b0 >> z) & 1) });
    x = y;
  }
  return w;
}
// History rows [start min, seconds, zone 1-n, src (1-3 slot, 4 web app, 0 HA), out, flags]: out 0 open, 1 program end,
// 2-7, 11 (wind) and 13 how it was closed; flags bit 0 resumed, bit 1 weather. Skipped starts: the firmware's mask
// (get hist "k", D-103), kept from the last answer.
let HSK = 0;
const hsk = (o) => ((HSK >> o) & 1) === 1;
const setSkips = (k) => (HSK = k);
// History outcome texts by out (2-14); 0 = open, 1 = program end have none.
const HOUT = [
  ,
  ,
  K('h_o2'),
  K('h_o3'),
  K('h_o4'),
  K('h_o5'),
  K('h_o6'),
  K('h_o7'),
  K('h_o8'),
  K('h_o9'),
  K('h_o10'),
  K('h_o11'),
  K('h_o12'),
  K('h_o13'),
  K('h_o14'),
];
// Day model, as the device Day tab: g = days from today, td = devToday(), hr / hy = history rows of the day and of
// the day before (null: not loaded or in the future), fz = today's factor (%) of each zone or null (durations as programmed).
// Overlaps: ov = windows of the bars as drawn (past days and today); on later days the factor is not known yet, so ov
// comes from the programmed durations and pos is set (possible overlaps); ovp = today's windows with the programmed durations. Bars { a, b, c (1-3 slot, 0 by hand), tl (tail), past, h (history) },
// list items { a, b, zi, k (slot index) | h (history row), tl }, overlap windows, nm = minute of now (-1 future, MIN_PER_DAY past).
function dayModel(Z, g, td, hr, hy, fz = []) {
  const dn = td.dn + g,
    nm = g < 0 ? MIN_PER_DAY : g ? -1 : td.m,
    real = !!hr,
    list = [];
  const col = (x) => (x[3] >= 1 && x[3] <= 3 ? x[3] : 0);
  const open = (z, k) =>
    [...(hr || []), ...(hy || [])].some((x) => x[2] === z && x[3] === k + 1 && !x[4]);
  const rows = Z.map((zn, zi) => {
    const bars = [];
    const bar = (a, b, c, tl, h) => {
      // h: from the history (done); a plan bar is split at now
      const x = Math.max(a, Math.min(b, nm));
      if (x > a) bars.push({ a, b: x, c, tl, past: 1, h });
      if (b > x) bars.push({ a: x, b, c, tl, past: 0, h });
    };
    if (real) {
      hr.forEach((x) => {
        if (x[2] !== zn.z) return;
        if (hsk(x[4])) {
          list.push({ a: x[0], b: x[0], zi, h: x });
          return;
        }
        const e = Math.min(x[0] + x[1] / S_PER_MIN, MIN_PER_DAY);
        bar(x[0], e, col(x), 0, 1);
        list.push({ a: x[0], b: e, zi, h: x });
      });
      (hy || []).forEach((x) => {
        const e = x[0] + x[1] / S_PER_MIN - MIN_PER_DAY;
        if (x[2] !== zn.z || hsk(x[4]) || e <= 0) return;
        bar(0, e, col(x), 1, 1);
        list.push({ a: 0, b: e, zi, h: x, tl: 1 });
      });
    }
    // Up to today the history replaces the program; today the program goes on after now.
    const f = !g && fz[zi] != null ? fz[zi] : null;
    if (!real || !g)
      zn.s.forEach((s0, k) => {
        const s = f == null ? s0 : { ...s0, d: adaptMin(s0.d, f) }; // today: the duration the device will run
        if (!s.e || !s.d) return;
        const add = (a, b, tl) => {
          if (real && a <= nm) {
            if (b > nm && open(zn.z, k)) bar(nm, b, k + 1, tl);
            return;
          } // started: in the history
          bar(a, b, k + 1, tl);
          list.push({ a, b, zi, k, tl });
        };
        if (runs(s, dn)) add(s.t, Math.min(s.t + s.d, MIN_PER_DAY), 0);
        if (runs(s, dn - 1) && s.t + s.d > MIN_PER_DAY) add(0, s.t + s.d - MIN_PER_DAY, 1);
      });
    return { zi, z: zn.z, bars };
  });
  list.sort((x, y) => x.a - y.a || x.zi - y.zi);
  return {
    dn,
    nm,
    real,
    rows,
    list,
    ov: g > 0 ? ovDay(Z, dn) : ovBars(rows),
    pos: g > 0,
    ovp: g ? null : ovDay(Z, dn),
    none: g < 0 && !real,
  };
}

// ---------------------------------------------------------------- the firmware "get" action
// esphome.<node>_get { what: hist | mhist | ecoraw | notes, arg } answers { j: <the JSON the device UI gets> },
// j already an object. Through HA the reply is { context, response: { j } }: read as (r.response || r).j,
// to be checked on a real HA.
function getCall(m, what, arg = 0) {
  const service = m && m.action('get');
  return service
    ? {
        type: 'call_service',
        domain: 'esphome',
        service,
        service_data: { what, arg },
        return_response: true,
      }
    : null;
}
async function irryGet(h, m, what, arg) {
  const q = getCall(m, what, arg);
  if (!q) throw new Error('no_svc');
  const r = await h.callWS(q);
  const x = (r && (r.response || r)) || {};
  return x.j;
}
// Firmware error text ("limit mon 2026-11-02 06:00-06:10 1,2,3,4", or a code) in the user language.
// The actions (rapid, set_slot, zone) answer a refusal with its code alone at the end of error_message, the same
// codes as their HTTP routes: worded as the device page words them (emsg of the device UI): the text e_<code> when
// the device has one (build.py inlines every e_ text), else the generic error around the message.
function errText(m, t, l, e) {
  const msg = String((e && (e.message || e.error)) || e);
  const g = msg.match(/limit (\w{3})(?: (\d{4})-(\d\d)-(\d\d))? (\d\d:\d\d)-(\d\d:\d\d) ([\d,]+)/);
  // HA wraps the device error_message: "Failed to execute the action call <name> on <device>: <message>".
  if (!g) {
    const k = msg.match(/(?:^|: )([a-z][a-z0-9_]*)$/);
    return k && I18N.en[`e_${k[1]}`] != null ? t(`e_${k[1]}`) : t('e_generic', { err: msg });
  }
  const when = g[2] ? dateText(l, g[2], g[3], g[4]) : dayNames(l)[DAYS.indexOf(g[1])];
  const zs = g[7].split(',').filter((z) => m.zones.includes(+z));
  return t('e_limit_at', {
    count: zs.length,
    when,
    from: g[5],
    to: g[6],
    zones: zs.map((z) => m.label(+z)).join(', '),
  });
}
// Overlap Warning "2 zones tue 2026-11-03 06:11-06:20 1,2" -> "mar 3 nov · <the device UI banner text>".
function ovlText(m, t, l, s) {
  const g = String(s).match(
    /^(\d+) zones (\w{3})(?: (\d{4})-(\d\d)-(\d\d))? (\d\d:\d\d)-(\d\d:\d\d) ([\d,]+)/,
  );
  if (!g) return s;
  const when = g[3] ? dateText(l, g[3], g[4], g[5]) : dayNames(l)[DAYS.indexOf(g[2])];
  return `${when} · ${t('ovl_ban', {
    count: +g[1],
    from: g[6],
    to: g[7],
    zones: g[8]
      .split(',')
      .filter((z) => m.zones.includes(+z))
      .map((z) => m.label(+z))
      .join(', '),
  })}`;
}
// Weather data in use, as the device Weather tab: "{n} days · estimated: wind, solar radiation" from Weather Days Used and
// Weather Fallback (humidity,wind,solar); null when both are empty.
const WFB = { humidity: K('m_rh'), wind: K('m_u'), solar: K('m_rs') };
function wdUsed(m, t) {
  const fb = m.so('weather_fallback'),
    du = m.so('weather_days_used');
  const n = parseInt(du && du.state, 10);
  const list =
    fb && !BAD.includes(fb.state)
      ? fb.state
          .split(',')
          .map((x) => WFB[x.trim()])
          .filter(Boolean)
          .map((k) => t(k).toLowerCase())
          .join(', ')
      : '';
  return (
    [isNaN(n) ? '' : t('m_days', { count: n }), list ? t('m_q_fb', { list }) : '']
      .filter(Boolean)
      .join(' · ') || null
  );
}
// Problems (spec §8.3): the health codes that are not OK, comma-separated, '' = all OK. Worded with the
// device UI texts of the Status health card; ovl with the Overlap Warning window.
const PROB = {
  net_trial: K('ch_trial'),
  net_lost: K('ch_net_lost'),
  clock_bad: K('ch_time_bad'),
  ha_lost: K('ch_ha_lost'),
  wind_old: K('ch_wind_old'),
};
const PROB_RAIN = {
  rain_old: K('rain_old'),
  rain_bad: K('rain_badv'),
  rain_unit: K('x_rain_unit'),
};
const probCodes = (s) =>
  String(s || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
function probText(m, t, l, p) {
  if (PROB[p]) return t(PROB[p]);
  if (PROB_RAIN[p]) return t('ch_rain_bad', { why: t(PROB_RAIN[p]) });
  if (p === 'ovl') {
    const ov = m.st('irrigation_overlap_warning');
    return ov && !BAD.includes(ov) ? `${t('ovl')}: ${ovlText(m, t, l, ov)}` : t('ovl');
  }
  return p;
}
// Last Event: the firmware writes codes, never sentences; the words are composed here, in the language of the
// HA user.
const EV_RUN = /^Run Z(\d): (\d+) min$/,
  EV_END = /^Run Z(\d) end$/;
// Firmware with the message catalogue: "<code>[ ok][ k=v ...]" (src/msgcore.h msg_pub_tick), worded with the
// device's own texts: msg_<code> ("." as "_"), msg_<code>_ok for the return of a condition. A word argument is
// shown through mw_<argument>_<word> when that text exists, an error code (EV_ERR_ARGS) through errText, else
// as it came. build.py inlines every msg_* and mw_* text (EV_KEYS).
const EV_MSG = /^([a-z]+\.[a-z0-9_]+)( ok)?((?: [a-z0-9_]+=\S*)*)$/,
  EV_ERR_ARGS = ['e', 'why'];
// A word argument through its device text mw_<argument>_<word> (the device page's msgArg, 13_markup.js), else as
// it came: the one rule of the Last Event arguments and of the Firmware Update Status error code.
const mwArg = (t, k, v) => (I18N.en[`mw_${k}_${v}`] != null ? t(`mw_${k}_${v}`) : v);
function msgText(m, t, l, s) {
  const g = s.match(EV_MSG),
    key = g && `msg_${g[1].replace(/\./g, '_')}${g[2] ? '_ok' : ''}`;
  if (!g || I18N.en[key] == null) return null;
  const a = {};
  for (const kv of g[3].split(' ').filter(Boolean)) {
    const i = kv.indexOf('='),
      k = kv.slice(0, i),
      v = kv.slice(i + 1);
    a[k] =
      I18N.en[`mw_${k}_${v}`] == null && EV_ERR_ARGS.includes(k) && /[a-z]/.test(v)
        ? errText(m, t, l, v)
        : mwArg(t, k, v);
  }
  return t(key, a);
}
// A message the firmware marked critical (the argument crit=1 at the end of the line, nat_msg.h MSG_HA_CRIT) is
// also a persistent notification of HA: only the flag is read, no list of codes here. One notification per
// device and code (a repeat replaces it); the line and its time are remembered in the browser, so a page that is
// opened again does not bring back a notification the user dismissed.
const EV_CRIT = /(?:^| )crit=1$/,
  CRIT_KEY = 'irry.crit.',
  CRIT_SEEN = new Map();
function critNotify(h, m, t, l) {
  const s = m && m.so('last_event'),
    id = m && m.E('last_event');
  if (!s || !h.callService || !EV_CRIT.test(s.state)) return;
  const key = `${s.state}|${s.last_changed || s.last_updated || ''}`;
  if (CRIT_SEEN.get(id) === key) return;
  CRIT_SEEN.set(id, key);
  try {
    if (localStorage.getItem(CRIT_KEY + id) === key) return;
    localStorage.setItem(CRIT_KEY + id, key);
  } catch (e) {
    /* private mode: once per page load */
  }
  Promise.resolve(
    h.callService('persistent_notification', 'create', {
      title: devName(m.dev),
      message: eventText(m, t, l, s.state),
      notification_id: `irry_${id}_${s.state.split(' ')[0]}`.replace(/[^a-z0-9_]/g, '_'),
    }),
  ).catch(() => {});
}
// Before the catalogue the firmware wrote short codes ("Run Z6: 10 min", "Run Z6 end", the HA action results):
// still worded here, for a device not updated yet and for the Last Event history of the last 48 h.
function eventText(m, t, l, s) {
  const x = msgText(m, t, l, s);
  if (x != null) return x;
  let g = s.match(EV_RUN);
  if (g) return t('x_ev_run', { zone: m.label(+g[1]), min: +g[2] });
  if ((g = s.match(EV_END))) return t('x_ev_end', { zone: m.label(+g[1]) });
  g = s.match(/^Rapid S(\d)(?:: (\d+) zones| refused: (.*))$/);
  if (g)
    return g[3] != null
      ? `${t('r')} · ${t('slot')} ${g[1]}: ${errText(m, t, l, g[3])}`
      : t('applied', { slot: +g[1], count: +g[2] });
  g = s.match(/^Set slot Z(\d) S(\d)(?: refused: (.*))?$/);
  if (g)
    return `${m.label(+g[1])} · ${t('slot')} ${g[2]}: ${g[3] != null ? errText(m, t, l, g[3]) : t('saved')}`;
  g = s.match(/^(.*) S(\d) [A-Z][A-Za-z ]+ refused: (.*)$/);
  if (g) return `${g[1]} · ${t('slot')} ${g[2]}: ${errText(m, t, l, g[3])}`;
  return s;
}
// Firmware Update Status in words.
const FW_ERR = /^error: (\S+)(?: \d+)?(.*)$/;
function fwText(t, s) {
  let g = s.match(/^(\S+) available( \(manual\))?$/);
  if (g) return t(g[2] ? K('fwn_avm') : K('fwn_av'), { ver: g[1] });
  if ((g = s.match(/^(\S+) rejected$/))) return t('fwn_rej_rb', { ver: g[1] });
  // "error: <code>[ <http status>]" (fwu.h fw_publish). A failure of a check or install: the code in the device's
  // words under fw_err, as the update card and the log show the err argument of fw.error / fw.check_error
  // (mw_err_<code>); the HTTP status is not shown there either. A refusal of the Install button (fw_install keeps its
  // code, e.g. fw_window): the refusal's own text alone, from controls.json as on the Firmware Install row (ctlWhy).
  // A code with no text stays as it came, as on the device page.
  if ((g = s.match(FW_ERR)))
    return I18N.en[`mw_err_${g[1]}`] == null && (CTLW.fwinst || {})[g[1]]
      ? ctlWhy(t, 'fwinst', g[1])
      : t('fw_err', { err: mwArg(t, 'err', g[1]) + g[2] });
  return (
    {
      'up to date': t('fwn_ok'),
      checking: t('fwn_chk'),
      installing: t('fwn_inst'),
      verifying: t('fwn_ver'),
      off: t('fwn_off'),
    }[s] ?? s
  );
}
// Login limiter (firmware 3.0, spec §8): the firmware decides attempts and bans, these only put its texts in words.
// Seconds as "45 s" / "2 min 30 s".
const fsec = (t, x) =>
  x < 60 ? `${x} s` : `${Math.floor(x / 60)} ${t('min')}${x % 60 ? ` ${x % 60} s` : ''}`;
// Security Last Event "<seq> <type> <role> <ip>[ <s>]": type, role and address; lock with its duration, refused with its count.
const SEC_EV = {
  ok: K('lk_e_ok'),
  fail: K('lk_e_fail'),
  lock: K('lk_e_lock'),
  unlock: K('lk_e_unlock'),
  refused: K('lk_e_refused'),
  logout: K('lk_e_logout'),
  pwd_change: K('lk_e_pwd_change'),
  cert_regen: K('lk_e_cert_regen'),
};
function secEvText(t, v) {
  if (v === 'none') return t('lk_noev');
  const g = v.match(/^\d+ ([a-z_]+) (admin|user|-) (\S+)(?: (\d+))?$/);
  if (!g || !SEC_EV[g[1]]) return v;
  const n = g[4] != null ? +g[4] : null;
  return [
    t(SEC_EV[g[1]]),
    g[2] === '-' ? '' : t(g[2] === 'admin' ? K('acc_admin') : K('acc_user')),
    g[3] === '-' ? '' : g[3],
    n == null ? '' : g[1] === 'lock' ? fsec(t, n) : g[1] === 'refused' ? `× ${n}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
// Security Ban List "ip until HH:MM; ..." or "ip +Ns" (clock unknown), "none" without bans.
function secBanText(t, v) {
  if (v === 'none') return t('lk_nob');
  return v
    .split('; ')
    .map((e) => {
      const g = e.match(/^(\S+) (?:until (\d\d:\d\d)|\+(\d+)s)$/);
      return !g
        ? e
        : g[2]
          ? t('x_sec_until', { ip: g[1], t: g[2] })
          : t('x_sec_for', { ip: g[1], d: fsec(t, +g[3]) });
    })
    .join(' · ');
}
// Text of one state for the row/format kind f; c = { h, m, t, l }.
function fmtState(f, s, c, row = {}) {
  const { t, m } = c,
    v = s.state;
  if (v === 'unavailable') return t('x_unav');
  const map = (o) => (o[v] ? t(o[v]) : v);
  switch (f) {
    case 'plant':
    case 'aux':
    case 'fwm':
    case 'units':
      return map(OPT[f]);
    case 'wdata':
      if ((v === 'ok' || v === 'fallback') && wdUsed(m, t)) return wdUsed(m, t); // falls through
    case 'method':
    case 'feed':
    case 'wpause':
    case 'tsrc':
    case 'wifi':
    case 'rtc':
    case 'pos':
    case 'moon':
      return map(STATE[f]);
    case 'buz':
      return map(OPT.buz);
    case 'leak':
      return BAD.includes(v) ? '-' : t(v === 'on' ? K('es_leak_y') : K('es_leak_n'));
    case 'posv': {
      // position value and where it comes from (row.ref: Position Source or Altitude Source)
      if (BAD.includes(v)) return '-';
      const x = devValue(parseFloat(v), s.attributes.unit_of_measurement, m.imp);
      const src = row.ref && c.h.states[row.ref];
      const val = x ? `${nf(x[0], x[2], c.l)} ${x[1]}` : `${nf(parseFloat(v), 4, c.l)}°`;
      return src && !BAD.includes(src.state) ? `${val} · ${fmtState('pos', src, c)}` : val;
    }
    case 'yes':
      return t(v === 'on' ? K('x_yes') : K('x_no'));
    case 'secev':
      return BAD.includes(v) ? '-' : secEvText(t, v);
    case 'bans':
      return BAD.includes(v) ? '-' : secBanText(t, v);
    case 'fp':
      return BAD.includes(v) ? '-' : v;
    case 'pw':
      return BAD.includes(v) ? '-' : t(v === 'on' ? K('vp_on') : K('vp_off'));
    case 'fwst':
      return BAD.includes(v) ? '-' : fwText(t, v);
    case 'batt':
      return BAD.includes(v) ? '-' : t(v === 'on' ? K('m_batt_low') : K('m_batt_ok'));
    case 'zact':
      return BAD.includes(v) || v === '-' ? t('m_none') : v;
    case 'ts':
      return BAD.includes(v) ? '-' : fmtTime(v, c);
    case 'prob':
      return v === ''
        ? t('allok')
        : BAD.includes(v)
          ? '-'
          : probCodes(v)
              .map((p) => probText(m, t, c.l, p))
              .join(' · ');
    case 'tsago':
      return BAD.includes(v) ? '-' : tsAgo(v, c);
    case 'dur': {
      const x = parseFloat(v);
      return isNaN(x) ? '-' : fdur(t, x);
    }
    case 'num': {
      const x = parseFloat(v);
      return isNaN(x) ? '-' : nf(x, x % 1 ? 1 : 0, c.l);
    } // a value with no unit (UV index)
    case 'open':
      return t(v === 'on' ? K('x_open') : K('x_closed'));
    case 'pair': {
      // value / threshold (row.ref), one unit when both share it
      const r2 = row.ref && c.h.states[row.ref];
      if (BAD.includes(v) || !r2) return fmtState('', s, c);
      const a = devValue(parseFloat(v), s.attributes.unit_of_measurement, m.imp),
        b = devValue(parseFloat(r2.state), r2.attributes.unit_of_measurement, m.imp);
      const da = a && a[2],
        db = row.int ? 0 : b && b[2]; // int: threshold in whole units, as the Settings field (step 1)
      if (a && b && a[1] === b[1]) return `${nf(a[0], da, c.l)} / ${nf(b[0], db, c.l)} ${a[1]}`;
      return `${fmtState('', s, c)} / ${fmtState('', r2, c)}`;
    }
    case 'next': {
      const p = row.ref && c.h.states[row.ref];
      if (p && p.state === 'on') return t('paused');
      return BAD.includes(v) ? t('z_off') : fmtTime(v, c);
    }
    case 'ovl':
      return BAD.includes(v) ? t('m_none') : ovlText(m, t, c.l, v);
    case 'event':
      return BAD.includes(v) ? '-' : eventText(m, t, c.l, v);
    case 'fw':
      return BAD.includes(v) ? '-' : fwText(t, v);
    case 'wsrc': {
      // no entity of its own: Ecowitt when paired or pairable, else HA when a source is set
      if (v && v !== 'none' && !BAD.includes(v)) return t('m_eco');
      const ha = (row.refs || []).some((r) => {
        const x = c.h.states[r];
        return x && !BAD.includes(x.state);
      });
      return t(ha ? K('m_ha') : K('m_none'));
    }
    case 'dir': {
      const d = parseFloat(v);
      return isNaN(d) ? '-' : `${t(WD[Math.round(d / 22.5) % 16])} · ${Math.round(d)}°`;
    }
    default: {
      if (BAD.includes(v)) return '-';
      const u = s.attributes.unit_of_measurement,
        x = devValue(parseFloat(v), u, m.imp);
      if (x) return `${nf(x[0], x[2], c.l)} ${x[1]}`;
      if (c.h.formatEntityState) return c.h.formatEntityState(s);
      return u ? `${v} ${u}` : v;
    }
  }
}

// ---------------------------------------------------------------- views
const heading = (text, icon) => ({ type: 'heading', heading: text, ...(icon ? { icon } : {}) });
const section = (cards, x = {}) => ({ type: 'grid', cards: cards.filter(Boolean), ...x });
const noDevice = (t) => ({
  type: 'sections',
  max_columns: 2,
  sections: [
    section([
      { type: 'markdown', content: `<ha-alert alert-type="warning">${t('x_no_dev')}</ha-alert>` },
    ]),
  ],
});
// Rows card: name in the device words, value translated and in the device units (edit: writable control).
// Rows of entities the device does not have are dropped, and so is a heading with no row after it.
// { note } is a text line, { name, value } a fixed value; only: { k, state } shows the row while that entity has that state
// (a list: one of them; no state: while it exists). ctl: the firmware control whose Blocked Controls code makes the
// control inert (see ctlWhy); dropped when the device has no Blocked Controls.
// dash_by: {k, state}: the row's value shown as a dash while that entity has that state.
const METHOD_OFF = { k: 'irrigation_method', state: METH_NONE };
function rows(m, list, x = {}) {
  const r = list
    .filter((e) => e && (!e.only || m.E(e.only.k)) && (e.head || e.note || e.value || m.E(e.k)))
    .map((e) => {
      const o = e.head || e.note || e.value ? { ...e } : { ...e, entity: m.E(e.k) };
      if (o.only)
        o.only =
          o.only.state === undefined ? undefined : { entity: m.E(e.only.k), state: e.only.state };
      if (o.dash_by)
        o.dash_by = m.E(e.dash_by.k)
          ? { entity: m.E(e.dash_by.k), state: e.dash_by.state }
          : undefined;
      if (o.ctl)
        o.ctl = m.E('blocked_controls') ? { entity: m.E('blocked_controls'), c: e.ctl } : undefined;
      delete o.k;
      for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k];
      return o;
    });
  const out = r.filter((e, i) => !e.head || (r[i + 1] && !r[i + 1].head));
  return out.some((e) => !e.head && !e.note)
    ? {
        type: 'custom:irry-rows-card',
        device: m.dev.id,
        rows: out,
        grid_options: { columns: 'full' },
        ...x,
      }
    : null;
}

// Zone heading: the output number and, when set, the name ("Zone 1 · North olives").
function zoneHead(m, t, n) {
  const l = m.st(`zone_${n}_label`);
  return l && !BAD.includes(l) ? `${t('x_zone_n', { n })} · ${l}` : t('x_zone_n', { n });
}
// One view section holding the in-card tabs card: tabs = [[id, name, [section, ...]], ...], empty tabs dropped.
// The id (stable, not the position) is what the browser remembers; def = tab shown when nothing is remembered.
function tabbed(m, view, tabs, def, layout) {
  const tb = tabs
    .map(([id, name, ss]) => ({ id, name, sections: ss.filter(Boolean).map((x) => x.cards) }))
    .filter((x) => x.sections.length);
  return {
    type: 'sections',
    max_columns: 4,
    sections: [
      section(
        [
          {
            type: 'custom:irry-tabs-card',
            device: m.dev.id,
            view,
            tabs: tb,
            ...(def ? { default: def } : {}),
            ...(layout ? { layout } : {}),
            grid_options: { columns: 'full' },
          },
        ],
        { column_span: 4 },
      ),
    ],
  };
}

// Control rules (spec §8.4): the firmware alone decides when a command is refused and publishes it as
// Blocked Controls, "<control>:<code>" comma separated ('' = everything allowed, the same pairs as status "ac").
const ctlList = (v) => {
  const o = {};
  if (v && !BAD.includes(v))
    for (const p of v.split(',')) {
      const i = p.indexOf(':');
      if (i > 0) o[p.slice(0, i)] = p.slice(i + 1);
    }
  return o;
};
// Texts of the codes, per control, from the firmware's controls.json (inlined by build.py: control -> code -> text
// keys, several keys joined as sentences); find "on" has none (a press restarts it: not inert, its answer shown).
const CTLW = {"zone":{"ota_pv":["e_ota_pv"],"open_limit":["e_open_limit"]},"aux":{"aux_zone":["e_aux_zone"],"aux_sync":["e_aux_sync"],"aux_ota":["e_aux_ota"]},"silence":{"none":["x_why_noalarm"]},"closeall":{"none":["x_why_nozone"]},"windign":{"nowind":["e_nowind"]},"fwchk":{"fw_off":["e_fw_off"],"fw_busy":["e_fw_busy"],"ota_busy":["e_ota_busy"],"fw_mem":["e_fw_mem"]},"fwinst":{"ota_factory":["e_ota_factory"],"fw_busy":["e_fw_busy"],"ota_busy":["e_ota_busy"],"fw_off":["e_fw_off"],"fw_none":["e_fw_none"],"fw_rejected":["e_fw_rejected"],"fw_force":["e_fw_force"],"fw_window":["e_fw_window"]},"cal":{"nodata":["e_nodata"]},"find":{},"meth":{"nosrc":["wind_nosrc"]},"wxpub":{"off":["wxp_0","wxp_0h"],"nosrc":["wxp_nosrc"]},"solo":{"rtc":["e_rtc"]}}
// Reasons shown as an error (red) rather than a warning: the zone limit asks the user to close a zone first.
const CTLE = ['open_limit'];
// Code of control c in the Blocked Controls text v, or '' (allowed).
const ctlCode = (v, c) => ctlList(v)[c] || '';
// Reason (truthy) why control c is inert with code, or '' (allowed, or find running).
const ctlWhy = (t, c, code) => {
  const ks = !code || code === 'on' ? null : (CTLW[c] || {})[code];
  if (!ks) return !code || code === 'on' ? '' : code === 'none' ? t('x_unav') : code;
  return ks.map((k) => t(k)).reduce((a, b) => a + (/[.!?:;]$/.test(a) ? ' ' : '. ') + b);
};
const LONG_MS = 500; // long press = history
// Zone N Manual: an opening is refused (ota_pv, open_limit); closing never.
const zoneCtl = { ctl: 'zone', off_on: true };
// Find Device: its answer shown while the firmware says it runs (find:on); a press restarts it.
const findRow = (m, t, name) => ({
  k: 'find_device',
  name,
  edit: true,
  wide: true,
  ok: t('find_ok'),
  ctl: 'find',
});
const silenceRow = (t, x = {}) => ({
  k: 'silence_alarm',
  name: t('silence'),
  edit: true,
  ...x,
  ctl: 'silence',
});

function statusView(m, t) {
  const E = m.E,
    has = (k) => !!E(k);
  const auxName = m.st('aux_label');
  // Zones as rows: a tile would show the switch state (On / Off) where the valve is Open / Closed.
  const zt = rows(
    m,
    m.zones
      .flatMap((n) => [
        { k: `zone_${n}_manual`, name: m.label(n), fmt: 'open', edit: true, zone: n, ...zoneCtl },
        // Always shown ("—" while empty): rows appearing on a command would resize the card.
        { k: `zone_${n}_end`, name: `${m.label(n)} · ${t('x_end')}`, fmt: 'ts', dash: true },
        // The zone's own next start (empty = none); a rain skip is said by the banner.
        { k: `zone_${n}_next_start`, name: `${m.label(n)} · ${t('next')}`, fmt: 'ts', dash: true },
      ])
      .concat([
        // Inactive while it would do nothing: no zone open.
        {
          k: 'close_all_zone_valves',
          name: t('close_all'),
          edit: true,
          wide: true,
          confirm: t('x_close_q'),
          ctl: 'closeall',
        },
      ]),
    { irr: true, msg_top: true },
  );
  return {
    type: 'sections',
    max_columns: 4,
    sections: [
      // No banner: its lines are in the cards (irrigation in Zones, health in Stato, weather in Duration adaptation).
      section([
        heading(t('st'), 'mdi:sprinkler-variant'),
        rows(m, [
          { k: 'zone_active', name: t('now_run'), fmt: 'zact' },
          // Valve Power: the state of the valve supply (read-only), tap = history like the other rows.
          {
            k: 'valve_power',
            name: t('vp'),
            fmt: 'pw',
            icon: ['mdi:power-plug', 'mdi:power-plug-off'],
          },
          {
            k: 'problems',
            name: t('x_problems'),
            fmt: 'prob',
            ref: E('irrigation_overlap_warning') || undefined,
          },
          {
            k: 'next_irrigation',
            name: t('next'),
            fmt: 'next',
            ref: E('programs_paused') || undefined,
          },
          { k: 'wind_resume', name: t('x_wind_res'), fmt: 'ts', dash: true },
          // Firmware and Wi-Fi are in Diagnostics only; every row is always painted, so the card keeps its height.
        ]),
        // Full-width buttons, one per line, the state on the button (st: on / off text) and long press = history; a
        // tile cannot be inert. Aux and Silence Alarm inert as the firmware says.
        rows(m, [
          m.aux && {
            k: 'aux',
            name: auxName && !BAD.includes(auxName) ? auxName : t('aux_def'),
            edit: true,
            wide: true,
            st: [t('vp_on'), t('vp_off')],
            ctl: 'aux',
          },
          {
            k: 'programs_paused',
            name: t('pause'),
            edit: true,
            wide: true,
            st: [t('x_yes'), t('x_no')],
          },
          silenceRow(t, { wide: true }),
        ]),
        // Duration adaptation in the same section: below Stato in every layout (a section of its own flows beside it).
        heading(t('m_meth'), 'mdi:sprout'),
        rows(m, [
          // The method select; inert as the firmware says (meth:nosrc, no weather source).
          { k: 'irrigation_method', name: t('m_meth'), fmt: 'method', edit: true, ctl: 'meth' },
          {
            k: 'weather_data',
            name: t('x_wdata'),
            fmt: 'wdata',
            refs: [E('weather_days_used'), E('weather_fallback')].filter(Boolean),
          },
          // Method off: factor and ET0 shown as a dash (the method state as the device reports it). Ecowitt and its
          // battery are in Diagnostics, a flat battery also in Problems.
          { k: 'irrigation_factor', name: t('m_f'), dash_by: METHOD_OFF },
          { k: 'irrigation_et0_yesterday', name: t('m_et0y'), dash_by: METHOD_OFF },
        ]),
      ]),
      zt && section([heading(t('zones'), 'mdi:map-marker-radius'), zt]), // no valve: no Zones section
      E('last_event') &&
        section([
          heading(t('x_log'), 'mdi:history'),
          { type: 'custom:irry-events-card', device: m.dev.id, grid_options: { columns: 'full' } },
        ]),
      // Rain and wind in one column: each value with its threshold on one row.
      section([
        heading(`${t('rain')} · ${t('wind_h')}`, 'mdi:weather-windy'),
        rows(m, [
          { head: t('rain') },
          {
            k: 'rain_last_24h',
            name: `${t('m_r24')} / ${t('rain_thr')}`,
            fmt: 'pair',
            ref: E('rain_skip_threshold') || undefined,
          },
          { k: 'rain_skip_active', name: t('rain_skip'), fmt: 'yes' },
          { head: t('wind_h') },
          {
            k: 'wind_mean_10_min',
            name: `${t('es_ws10')} / ${t('rain_thr')}`,
            fmt: 'pair',
            int: true,
            ref: E('wind_mean_threshold') || undefined,
          },
          {
            k: 'weather_wind_gust',
            name: `${t('w_gust')} / ${t('rain_thr')}`,
            fmt: 'pair',
            int: true,
            ref: E('wind_gust_threshold') || undefined,
          },
          { k: 'wind_over_threshold', name: t('x_wind_over'), fmt: 'yes' },
          { k: 'wind_pause', name: t('wp'), fmt: 'wpause' },
          // Ignored by the firmware without a wind pause or wait; its answer in the card's message line.
          {
            k: 'ignore_wind',
            name: t('wind_ign'),
            edit: true,
            wide: true,
            ok: t('wind_ignd'),
            ctl: 'windign',
          },
        ]),
      ]),
    ].filter(Boolean),
  };
}

function irrigationView(m, t) {
  const E = m.E,
    has = (k) => !!E(k),
    dev = m.dev.id;
  const zone = (n) =>
    section([
      heading(zoneHead(m, t, n), 'mdi:sprinkler-variant'),
      rows(m, [
        // The end of the opening, in the format of the next start (a tile shows a long date).
        { k: `zone_${n}_end`, name: t('x_end'), fmt: 'ts', hide_empty: true },
        { k: `zone_${n}_next_start`, name: t('next'), fmt: 'ts', hide_empty: true },
        {
          k: `zone_${n}_manual`,
          name: t('x_man_open'),
          fmt: 'open',
          edit: true,
          zone: n,
          ...zoneCtl,
        },
        { k: `zone_${n}_irrigation_factor`, name: t('x_zf') },
      ]),
      { type: 'custom:irry-slot-card', device: dev, zone: n, grid_options: { columns: 'full' } },
    ]);
  // Rapid alone in the first column, zones in row order on the other three (Z1 Z2 Z3 / Z4 Z5 Z6 / Z7): the sections
  // view packs columns by height, so the layout is the tabs card's own grid ("lead"), one tab and no bar.
  return tabbed(
    m,
    'irrigation',
    [
      [
        'all',
        t('r'),
        [
          section([
            heading(t('r'), 'mdi:flash'),
            rows(m, [
              { k: 'irrigation_overlap_warning', name: t('ovl'), fmt: 'ovl', hide_empty: true },
            ]),
            { type: 'custom:irry-rapid-card', device: dev, grid_options: { columns: 'full' } },
          ]),
          ...m.zones.map(zone),
        ],
      ],
    ],
    null,
    'lead',
  );
}

// Day: the device Day tab (timeline and day list), plan from the slot entities, history from get hist.
function dayView(m, t) {
  return {
    type: 'sections',
    max_columns: 4,
    sections: [
      section(
        [{ type: 'custom:irry-day-card', device: m.dev.id, grid_options: { columns: 'full' } }],
        { column_span: 4 },
      ),
    ],
  };
}

// 24-hour clock of the HA user (Profile → Time format), for mini-graph-card.
function hour24(h) {
  const f = h && h.locale && h.locale.time_format;
  if (f === '24') return true;
  if (f === '12') return false;
  try {
    const l = f === 'system' ? undefined : (h && h.locale && h.locale.language) || 'en';
    const c = new Intl.DateTimeFormat(l, { hour: 'numeric' }).resolvedOptions().hourCycle;
    return c === 'h23' || c === 'h24';
  } catch (e) {
    return true;
  }
}
// Graph decimals of the HA unit, as the device units table (°C 1, km/h 1, hPa 1, inHg 2, mm 1, in 2; % and W/m² 0).
function unitDec(m, k) {
  const s = m.so(k),
    u = s && s.attributes.unit_of_measurement,
    x = UNIT[u];
  if (!x) return 0;
  const d = DEV[x[0]].find((e) => e[0] === u);
  return d ? d[1] : DEV[x[0]][0][1];
}

function weatherView(m, t, opt = {}) {
  const E = m.E,
    has = (k) => !!E(k);
  const ce = typeof customElements !== 'undefined' ? customElements : { get: () => null };
  const ents = (ks) => ks.filter(([k]) => E(k)).map(([k, name]) => ({ entity: E(k), name }));
  const mini = !!ce.get('mini-graph-card') && opt.mini_graph !== false;
  const h24 = hour24(m.h);
  const graph = (title, ks) => {
    const e = ents(ks);
    if (!e.length) return null;
    return mini
      ? {
          type: 'custom:mini-graph-card',
          name: title,
          hours_to_show: 24,
          points_per_hour: 6,
          line_width: 2,
          entities: e,
          hour24: h24,
          decimals: unitDec(m, ks[0][0]),
          show: {
            legend: e.length > 1,
            average: true,
            extrema: true,
            labels: false,
            fill: false,
            points: false,
          },
          grid_options: { columns: 12 },
        }
      : {
          type: 'history-graph',
          title,
          hours_to_show: 24,
          entities: e,
          grid_options: { columns: 12 },
        };
  };
  const labels = {};
  WD_KEYS.forEach((k, i) => {
    labels[k] = t(WD[i]);
  });
  const rose = has('weather_wind_direction') &&
    has('weather_wind_speed') &&
    !!ce.get('windrose-card') &&
    opt.windrose !== false && {
      type: 'custom:windrose-card',
      title: t('w_dir'),
      refresh_interval: 300,
      windspeed_bar_location: 'bottom',
      // Same counting as the device rose (spec §27.10): 8 sectors of 45° and every combination weighted by the
      // seconds it lasted. The default direction-first counts one sample per published direction change, and the
      // firmware publishes the direction only on a 5° change, so a still vane in calm air was under-counted.
      rose_config: { center_calm_percentage: true, wind_direction_count: 8 },
      matching_strategy: { name: 'full-time' },
      direction_labels: {
        custom_labels: labels,
        show_cardinal_directions: true,
        show_intercardinal_directions: true,
        show_secondary_intercardinal_directions: false,
      },
      wind_direction_entity: { entity: E('weather_wind_direction'), use_statistics: false },
      windspeed_entities: [
        {
          entity: E('weather_wind_speed'),
          name: t('w_spd'),
          speed_unit: 'auto',
          use_statistics: false,
          output_speed_unit: m.imp ? 'mph' : 'kph',
        },
      ],
      buttons_config: {
        location: 'bottom',
        buttons: [
          // The device's periods, rolling: last 24 hours and last 7 days (HA keeps about 10 days of states).
          { type: 'period_selector', button_text: t('wx_24'), period_back: '-24h', active: true },
          { type: 'period_selector', button_text: t('wx_7'), period_back: '-7d' },
        ],
      },
      current_direction: { show_arrow: true },
      grid_options: { columns: 12 },
    };
  const S = {
    wind: section([
      heading(t('es_g_wind'), 'mdi:weather-windy'),
      rose,
      ...(mini
        ? [
            graph(t('w_spd'), [['weather_wind_speed', t('w_spd')]]),
            graph(t('w_gust'), [['weather_wind_gust', t('w_gust')]]),
          ]
        : [
            graph(t('es_g_wind'), [
              ['weather_wind_speed', t('w_spd')],
              ['wind_mean_10_min', t('es_ws10')],
              ['weather_wind_gust', t('w_gust')],
            ]),
          ]),
    ]),
    sens: section([
      heading(t('wx_s'), 'mdi:format-list-bulleted'),
      rows(m, [
        { head: t('es_g_out') },
        { k: 'weather_temperature', name: t('m_t') },
        { k: 'weather_humidity', name: t('m_rh') },
        { head: t('x_pressure') },
        { k: 'weather_pressure', name: t('m_pa') },
        { k: 'weather_pressure_sea_level', name: t('m_psl') },
        { head: t('rain') },
        { k: 'weather_rain_today', name: t('es_rd') },
        { k: 'weather_rain_rate', name: t('es_rr') },
        { k: 'weather_rain_event', name: t('es_re') },
        { k: 'rain_last_24h', name: t('m_r24') },
        { head: t('wind_h') },
        { k: 'weather_wind_speed', name: t('w_spd') },
        { k: 'wind_mean_10_min', name: t('es_ws10') },
        { k: 'weather_wind_gust', name: t('w_gust') },
        { k: 'weather_wind_direction', name: t('w_dir'), fmt: 'dir' },
        { head: t('x_sun') },
        { k: 'weather_solar_radiation', name: t('m_rs') },
        { k: 'weather_uv_index', name: t('es_uv'), fmt: 'num' },
        // computed by the firmware from the device position (spec §27.13); empty when polar day/night
        { k: 'sunrise', name: t('sunrise'), fmt: 'ts', dash: true },
        { k: 'sunset', name: t('sunset'), fmt: 'ts', dash: true },
        { k: 'moon_phase', name: t('moon'), fmt: 'moon' },
        { k: 'moon_illumination', name: t('moon_il') },
        { head: t('es_g_in') },
        { k: 'weather_indoor_temperature', name: t('m_t') },
        { k: 'weather_indoor_humidity', name: t('m_rh') },
        { head: t('es_g_soil') },
        ...[1, 2, 3, 4].map((n) => ({
          k: `weather_soil_moisture_${n}`,
          name: `${t('es_sm')} CH${n}`,
          hide_empty: true,
        })),
        { head: t('es_g_air') },
        { k: 'weather_pm2_5', name: `${t('es_pm25')} CH1`, hide_empty: true },
        { head: t('es_g_oth') },
        { k: 'weather_water_leak', name: t('es_leak'), fmt: 'leak', hide_empty: true },
        { k: 'weather_lightning_distance', name: t('es_ltd'), hide_empty: true },
        { k: 'weather_lightning_count', name: t('es_ltn'), hide_empty: true },
        { head: t('x_station') },
        { k: 'weather_feed', name: t('x_station'), fmt: 'feed' },
        { k: 'weather_last_update', name: t('m_eco_rx'), fmt: 'tsago' },
        { k: 'weather_battery', name: t('m_batt'), fmt: 'batt' },
      ]),
    ]),
    graphs: section([
      heading(t('wx_g'), 'mdi:chart-line'),
      graph(t('m_t'), [
        ['weather_temperature', t('es_g_out')],
        ['weather_indoor_temperature', t('es_g_in')],
      ]),
      graph(t('m_rh'), [
        ['weather_humidity', t('es_g_out')],
        ['weather_indoor_humidity', t('es_g_in')],
      ]),
      graph(t('m_psl'), [['weather_pressure_sea_level', t('m_psl')]]),
      graph(t('m_rs'), [['weather_solar_radiation', t('m_rs')]]),
    ]),
    coef: section([
      heading(t('wx_c'), 'mdi:sprout'),
      { type: 'custom:irry-coef-card', device: m.dev.id, grid_options: { columns: 'full' } },
    ]),
    eco:
      has('weather_feed') &&
      section([
        heading(t('m_eco'), 'mdi:access-point'),
        { type: 'custom:irry-eco-card', device: m.dev.id, grid_options: { columns: 'full' } },
      ]),
    rain: section([
      heading(t('rain'), 'mdi:weather-pouring'),
      graph(t('es_rr'), [['weather_rain_rate', t('es_rr')]]),
      has('weather_rain_today') && {
        type: 'statistics-graph',
        title: `${t('wx_7')} · ${t('x_rain_daily')}`,
        entities: [{ entity: E('weather_rain_today'), name: t('x_rain_daily') }], // HA adds " (<stat type>)" to the name: no legend
        stat_types: ['change'],
        period: 'day',
        days_to_show: 7,
        chart_type: 'bar',
        hide_legend: true,
        grid_options: { columns: 12 },
      },
    ]),
  };
  // Tabs sized to one screen: values now, the graphs, the raw Ecowitt upload.
  return tabbed(
    m,
    'weather',
    [
      ['graphs', t('wx_g'), [S.wind, S.graphs, S.rain]],
      ['now', t('x_tab_now'), [S.sens, S.coef]],
      ['ecowitt', t('m_eco'), [S.eco]],
    ],
    'graphs',
  );
}

function settingsView(m, t) {
  const E = m.E;
  // Weather source as the device: Ecowitt when the feed is paired or pairable; the HA fields stay editable otherwise
  // (HA has no source entity, so with no source they are the way to choose Home Assistant).
  const ECO = ['unpaired', 'stale', 'ok'],
    NOECO = ['none', ...BAD];
  // Installed firmware: HA ESPHome writes sw_version as "<project version> (ESPHome <version>)".
  const ver = String(m.dev.sw_version || '').split(' ')[0];
  const zone = (n) =>
    section([
      heading(zoneHead(m, t, n), 'mdi:sprinkler-variant'),
      rows(m, [
        { k: `zone_${n}_label`, name: t('x_zname'), edit: true },
        { k: `zone_${n}_plant_type`, name: t('x_pt'), fmt: 'plant', edit: true },
        { k: `zone_${n}_sheltered_from_rain`, name: t('m_sh'), edit: true },
        { k: `zone_${n}_sheltered_from_wind`, name: t('m_wx'), edit: true },
      ]),
    ]);
  const S = {
    rain: section([
      heading(t('rain'), 'mdi:weather-pouring'),
      rows(m, [
        { k: 'rain_skip_threshold', name: t('rain_thr'), edit: true },
        {
          k: 'rain_entity',
          name: t('rain_ent'),
          edit: true,
          pick: 'sensor',
          pat: '^sensor\\.[a-z0-9_]+$',
          only: { k: 'weather_feed', state: NOECO },
        },
        {
          k: 'rain_attribute',
          name: t('rain_attr'),
          edit: true,
          only: { k: 'weather_feed', state: NOECO },
        },
        { note: t('m_rain_eco'), only: { k: 'weather_feed', state: ECO } },
      ]),
    ]),
    wind: section([
      heading(t('wind_h'), 'mdi:weather-windy'),
      rows(m, [
        { k: 'wind_mean_threshold', name: t('w_thr_u'), edit: true, int: true },
        { k: 'wind_gust_threshold', name: t('w_thr_g'), edit: true, int: true },
      ]),
    ]),
    wx: section([
      heading(t('wx'), 'mdi:weather-partly-cloudy'),
      rows(m, [
        {
          k: 'weather_feed',
          name: t('x_wsrc'),
          fmt: 'wsrc',
          refs: [E('weather_prefix'), E('rain_entity')].filter(Boolean),
        },
        { k: 'irrigation_method', name: t('m_meth'), fmt: 'method', edit: true, ctl: 'meth' },
        {
          k: 'weather_prefix',
          name: t('m_pfx'),
          edit: true,
          pat: '^sensor\\.[a-z0-9_]+$',
          only: { k: 'weather_feed', state: NOECO },
        },
      ]),
      E('irrigation_reference_et0') && {
        type: 'custom:irry-cal-card',
        device: m.dev.id,
        grid_options: { columns: 'full' },
      },
      rows(m, [
        { head: t('x_position') },
        { k: 'latitude', name: t('m_lat'), fmt: 'posv', ref: E('position_source') || undefined },
        { k: 'longitude', name: t('m_lon'), fmt: 'posv', ref: E('position_source') || undefined },
        { k: 'altitude', name: t('m_alt'), fmt: 'posv', ref: E('altitude_source') || undefined },
      ]),
    ]),
    buz:
      E('alarm_sound') &&
      section([
        heading(t('buz'), 'mdi:volume-high'),
        rows(m, [
          { k: 'alarm_sound', name: t('buz'), fmt: 'buz', edit: true },
          {
            k: 'quiet_from',
            name: t('buz_from'),
            edit: true,
            only: { k: 'alarm_sound', state: 'Quiet Hours' },
          },
          {
            k: 'quiet_to',
            name: t('buz_to'),
            edit: true,
            only: { k: 'alarm_sound', state: 'Quiet Hours' },
          },
          { note: t('buz_h') },
          silenceRow(t),
        ]),
      ]),
    aux: section([
      heading(t('aux_def'), 'mdi:power-socket-eu'),
      rows(m, [
        { k: 'aux_label', name: t('aux_name'), edit: true },
        { k: 'aux_mode', name: t('aux_m'), fmt: 'aux', edit: true },
        { k: 'aux_on_delay', name: t('aux_ton'), edit: true },
        { k: 'aux_off_delay', name: t('aux_tof'), edit: true },
      ]),
    ]),
    sys: section([
      heading(t('s'), 'mdi:cog'),
      rows(m, [
        { k: 'units', name: t('units'), fmt: 'units', edit: true },
        { k: 'manual_max_duration', name: t('mmax'), edit: true },
        { head: t('fw') },
        { k: 'firmware_update_status', name: t('fwn'), fmt: 'fw' },
        { k: 'firmware_update_mode', name: t('x_fwm'), fmt: 'fwm', edit: true },
        { k: 'firmware_check', name: t('fwn_check'), edit: true, ctl: 'fwchk' },
        // Install (HA button, no force).
        {
          k: 'firmware_install',
          name: t('fwn_go'),
          fmt: 'fwgo',
          ref: E('firmware_update_status') || undefined,
          edit: true,
          ctl: 'fwinst',
        },
        { k: 'firmware_last_check', name: t('fwn_last'), fmt: 'tsago' },
      ]),
      m.action('get') && {
        type: 'custom:irry-notes-card',
        device: m.dev.id,
        grid_options: { columns: 'full' },
      },
      rows(m, [
        { head: t('time') },
        { k: 'time_zone', name: t('tz') },
        { k: 'rtc', name: t('rtc'), fmt: 'rtc' },
        { head: t('x_device') },
        { k: 'restart', name: t('restart_b'), confirm: t('x_restart_q'), edit: true },
      ]),
    ]),
    // Diagnostics (moved from Status): installed firmware, time, network, station.
    diag: section([
      heading(t('x_diag'), 'mdi:information-outline'),
      rows(m, [
        { head: t('fw') },
        ver && { name: t('fw_cur'), value: ver },
        { k: 'firmware_update_status', name: t('fwn'), fmt: 'fw' },
        { k: 'firmware_update_mode', name: t('x_fwm'), fmt: 'fwm' },
        { k: 'firmware_source', name: t('x_fwsrc') },
        { head: t('time') },
        { k: 'time_source', name: t('x_tsrc'), fmt: 'tsrc' },
        { k: 'time_valid', name: t('x_tvalid'), fmt: 'yes' },
        { head: t('wifi') },
        { k: 'wi_fi_network', name: t('wifi'), fmt: 'wifi' },
        { k: 'wi_fi_signal', name: t('signal') },
        { k: 'ip_address', name: t('ip') },
        { k: 'uptime', name: t('uptime'), fmt: 'dur' },
        { head: t('m_eco') },
        { k: 'weather_feed', name: t('x_eco_pair'), fmt: 'feed' },
        { k: 'weather_last_update', name: t('m_eco_rx'), fmt: 'tsago' },
        { k: 'weather_battery', name: t('m_batt'), fmt: 'batt' },
        // Find Device at the end of Diagnostics, full width.
        findRow(m, t, t('find')),
      ]),
    ]),
    // Security (firmware 3.0): login limiter and HTTPS fingerprints, as the device publishes them; no action (HA is not admin).
    sec: section([
      heading(t('sec'), 'mdi:shield-lock-outline'),
      rows(m, [
        { head: t('lk_t') },
        { k: 'security_login_lockout', name: t('x_sec_lock'), fmt: 'yes' },
        { k: 'security_active_bans', name: t('lk_bans'), fmt: 'num' },
        { k: 'security_ban_list', name: t('x_sec_list'), fmt: 'bans' },
        { k: 'security_failed_logins', name: t('lk_fails'), fmt: 'num' },
        { k: 'security_last_event', name: t('x_sec_ev'), fmt: 'secev' },
        { head: 'HTTPS' },
        { k: 'tls_key_fingerprint', name: t('tls_spki'), fmt: 'fp' },
        { k: 'tls_certificate_fingerprint', name: t('tls_crt'), fmt: 'fp' },
        { only: { k: 'tls_key_fingerprint' }, note: t('tls_note') },
      ]),
    ]),
  };
  return tabbed(m, 'settings', [
    ['zones', t('zones'), m.zones.map(zone)],
    ['weather', t('wx'), [S.rain, S.wind, S.wx]],
    ['aux', t('aux_def'), [m.aux && S.aux]],
    ['system', t('s'), [S.sys, S.diag, S.sec, S.buz]],
  ]);
}

// HACS cards load in parallel with this file: wait (max HACS_WAIT ms) for the ones listed as dashboard resources, so
// the weather view does not drop them when this strategy registers first. One defined later regenerates the
// dashboard through shouldRegenerate (regenKey has the defined HACS cards).
const HACS_WAIT = 1500;
const HACS = ['windrose-card', 'mini-graph-card'];
async function hacsReady(hass) {
  if (typeof customElements === 'undefined' || HACS.every((n) => customElements.get(n))) return;
  let res = [];
  try {
    res = await hass.callWS({ type: 'lovelace/resources' });
  } catch (e) {
    return;
  }
  if (!Array.isArray(res)) return;
  const want = HACS.filter(
    (n) => !customElements.get(n) && res.some((r) => String(r.url || '').includes(n)),
  );
  if (!want.length) return;
  await Promise.race([
    Promise.all(want.map((n) => customElements.whenDefined(n))),
    new Promise((ok) => setTimeout(ok, HACS_WAIT)),
  ]);
}

const VIEWS = {
  status: statusView,
  irrigation: irrigationView,
  day: dayView,
  weather: weatherView,
  settings: settingsView,
};
class IrryViewStrategy {
  static view(kind, config, hass) {
    const t = tr(lang(hass, config)),
      m = irryModel(hass, config && config.device, lang(hass, config));
    if (!m) return noDevice(t);
    return VIEWS[kind](m, t, config || {});
  }
}
class IrryStatusStrategy extends HTMLElement {
  static async generate(c, h) {
    return IrryViewStrategy.view('status', c, h);
  }
}
class IrryIrrigationStrategy extends HTMLElement {
  static async generate(c, h) {
    return IrryViewStrategy.view('irrigation', c, h);
  }
}
class IrryDayStrategy extends HTMLElement {
  static async generate(c, h) {
    return IrryViewStrategy.view('day', c, h);
  }
}
class IrryWeatherStrategy extends HTMLElement {
  static async generate(c, h) {
    await hacsReady(h);
    return IrryViewStrategy.view('weather', c, h);
  }
}
class IrrySettingsStrategy extends HTMLElement {
  static async generate(c, h) {
    return IrryViewStrategy.view('settings', c, h);
  }
}
// The views of one device; Irrigation and Day only when it has valves (Zone N Manual entities: Irry Weather publishes
// none), Weather only when it has weather data.
async function boardViews(m, t, config, hass) {
  const views = [
    { title: t('st'), path: 'status', icon: 'mdi:sprinkler-variant', ...statusView(m, t) },
  ];
  if (m.zones.length)
    views.push(
      {
        title: t('x_irrigation'),
        path: 'irrigation',
        icon: 'mdi:calendar-clock',
        ...irrigationView(m, t),
      },
      { title: t('g'), path: 'day', icon: 'mdi:calendar-today', ...dayView(m, t) },
    );
  if (m.E('weather_temperature') || m.E('weather_wind_speed')) {
    await hacsReady(hass);
    views.push({
      title: t('wx'),
      path: 'weather',
      icon: 'mdi:weather-partly-cloudy',
      ...weatherView(m, t, config || {}),
    });
  }
  views.push({ title: t('cfg'), path: 'settings', icon: 'mdi:cog', ...settingsView(m, t) });
  return views;
}
// Name of the dashboard as a whole: it serves every Irry product (Irry The Seven, Irry Weather).
const PRODUCT = 'Irry Products';
const devName = (d) => d.name_by_user || d.name || 'Irry';
// Irry devices in a stable order (name, then id), not the registry order.
const boards = (hass) =>
  irryDevices(hass).sort(
    (a, b) => devName(a).localeCompare(devName(b)) || String(a.id).localeCompare(String(b.id)),
  );
// URL prefix of each device's subviews: "irry-" and the MAC suffix (stable, readable), else the device id; never a
// leading digit (HA reads it as a view index). A suffix two devices share falls back to the id.
function boardPaths(ds) {
  const mac6 = (d) => {
    const x = ((d.connections || []).find((c) => c[0] === 'mac') || [])[1];
    return x ? x.replace(/:/g, '').slice(-6).toLowerCase() : '';
  };
  const n = {};
  for (const d of ds) {
    const k = mac6(d);
    if (k) n[k] = (n[k] || 0) + 1;
  }
  return Object.fromEntries(
    ds.map((d) => [
      d.id,
      `irry-${mac6(d) && n[mac6(d)] === 1 ? mac6(d) : slug(String(d.id)).replace(/_/g, '-')}`,
    ]),
  );
}
// Overview card of one device: name (tap = its Status), what the firmware publishes about it now, and one button per
// view. Only firmware entities, nothing recomputed here.
function boardCard(m, t, base, views) {
  const go = (p) => ({ action: 'navigate', navigation_path: `${base}-${p}` });
  return section([
    {
      type: 'heading',
      heading: devName(m.dev),
      icon: 'mdi:sprinkler-variant',
      tap_action: go('status'),
    },
    rows(m, [
      { k: 'zone_active', name: t('now_run'), fmt: 'zact' },
      { k: 'next_irrigation', name: t('next'), fmt: 'next' },
      { k: 'problems', name: t('x_problems'), fmt: 'prob' },
      {
        k: 'programs_paused',
        name: t('pause'),
        fmt: 'yes',
        only: { k: 'programs_paused', state: 'on' },
      },
      {
        k: 'security_login_lockout',
        name: t('x_sec_lock'),
        fmt: 'yes',
        only: { k: 'security_login_lockout', state: 'on' },
      },
    ]),
    ...views.map((v) => ({
      type: 'button',
      name: v.title,
      show_icon: false,
      show_name: true,
      tap_action: go(v.path),
      grid_options: { columns: 3, rows: 1 },
    })),
  ]);
}
class IrryDashboardStrategy extends HTMLElement {
  // Title and icon proposed by Home Assistant's Add dashboard dialog (the user can change both there); the title
  // a dashboard keeps is the one saved when it is created, not the one generate() returns.
  static getCreateSuggestions() {
    return { title: PRODUCT, icon: 'mdi:sprinkler-variant' };
  }
  // One device (or device: set): its views as tabs. Two or more: an overview first, each device's views as subviews
  // under its own path prefix, Back to the overview.
  static async generate(config, hass) {
    const l = lang(hass, config),
      t = tr(l),
      ds = config && config.device ? [] : boards(hass);
    if (ds.length < 2) {
      const m = irryModel(hass, config && config.device, l);
      if (!m) return { title: 'Irry', views: [{ title: 'Irry', path: 'irry', ...noDevice(t) }] };
      return { title: devName(m.dev), views: await boardViews(m, t, config, hass) };
    }
    const paths = boardPaths(ds),
      cards = [],
      sub = [];
    for (const d of ds) {
      const m = irryModel(hass, d.id, l),
        vs = await boardViews(m, t, config, hass),
        base = paths[d.id];
      cards.push(boardCard(m, t, base, vs));
      // back_path relative like navigation_path: HA resolves it against the current dashboard URL.
      for (const { icon, ...v } of vs)
        sub.push({
          ...v,
          title: `${devName(d)} · ${v.title}`,
          path: `${base}-${v.path}`,
          subview: true,
          back_path: 'irry',
        });
    }
    return {
      title: 'Irry',
      views: [
        {
          title: 'Irry',
          path: 'irry',
          icon: 'mdi:sprinkler-variant',
          type: 'sections',
          max_columns: 4,
          sections: cards,
        },
        ...sub,
      ],
    };
  }
}

// HA regenerates a strategy only on registry changes. What generate() reads from states (zone names, R8 Mode,
// Aux name, units) and the Irry actions change without one, so they are compared here as well.
const REGEN = new WeakMap();
function regenKey(hass, config) {
  if (!hass) return '';
  let c = REGEN.get(hass);
  if (!c) REGEN.set(hass, (c = new Map()));
  const want = (config && config.device) || '';
  if (!c.has(want)) {
    const one = (w) => {
      const m = irryModel(hass, w || undefined, 'en');
      return m
        ? [
            [1, 2, 3, 4, 5, 6, 7, 8].map((n) => m.st(`zone_${n}_label`) ?? null),
            m.st('r8_mode') ?? null,
            m.st('aux_label') ?? null,
            m.st('units') ?? null,
            !!(m.E('weather_temperature') || m.E('weather_wind_speed')),
            Object.keys((hass.services && hass.services.esphome) || {}).sort(),
            typeof customElements === 'undefined' ? [] : HACS.filter((n) => customElements.get(n)),
          ]
        : null;
    };
    // Several devices without device: every one (added, removed, renamed, its own key); else the one shown.
    const ds = want ? [] : boards(hass);
    c.set(
      want,
      JSON.stringify(ds.length < 2 ? one(want) : ds.map((d) => [d.id, devName(d), one(d.id)])),
    );
  }
  return c.get(want);
}
function shouldRegenerate(config, oldHass, newHass) {
  return !!oldHass && regenKey(oldHass, config) !== regenKey(newHass, config);
}
[
  IrryDashboardStrategy,
  IrryStatusStrategy,
  IrryIrrigationStrategy,
  IrryDayStrategy,
  IrryWeatherStrategy,
  IrrySettingsStrategy,
].forEach((C) => {
  C.shouldRegenerate = shouldRegenerate;
});

// ---------------------------------------------------------------- cards
const CSS = `
  .wrap{padding:0 16px 16px} .row{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:8px 0}
  .slot{border-top:1px solid var(--divider-color);padding-top:10px;margin-top:10px}
  .slot:first-child{border-top:0;margin-top:0}
  .sh{display:flex;align-items:center;gap:8px;cursor:pointer;min-height:32px} .sh .b{flex:1} .sh .sub{color:var(--secondary-text-color);font-weight:400}
  .sh .cv{color:var(--secondary-text-color);transition:transform .15s} .slot.open .sh .cv{transform:rotate(90deg)}
  .slot.off .sh .b{color:var(--secondary-text-color)} .est{font-size:13px;color:var(--secondary-text-color)}
  label{font-size:14px;color:var(--secondary-text-color);display:flex;gap:6px;align-items:center}
  input,select{font:inherit;color:var(--primary-text-color);background:var(--card-background-color,#fff);
    border:1px solid var(--divider-color);border-radius:6px;padding:4px 6px}
  select[aria-disabled=true]{cursor:default;border-style:dashed}
  input[type=number]{width:5em} .b{font-weight:500;color:var(--primary-text-color)}
  .days{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
  button.day{width:34px;height:34px;border-radius:50%;padding:0;font-weight:500;background:none;
    border:1px solid var(--divider-color);color:var(--secondary-text-color)}
  button.day.on{background:var(--primary-color);border-color:transparent;color:var(--text-primary-color,#fff);font-weight:700}
  button.day.all{width:auto;height:30px;border-radius:6px;padding:0 10px;margin-left:8px;align-self:center;font-size:13px;
    border:1px dashed var(--divider-color);color:var(--primary-color);background:none;font-weight:500}
  button.day.all.on{border-style:solid;border-color:var(--primary-color)}
  button{font:inherit;border:0;border-radius:6px;padding:6px 14px;cursor:pointer;background:var(--primary-color);color:var(--text-primary-color,#fff)}
  button.s{background:none;color:var(--primary-color);padding:2px 6px} button:disabled{opacity:.5;cursor:default}
  .r.wide{display:block;padding:6px 0} .r.wide + .r.wide{border-top:0;padding-top:0}
  button.w{display:flex;width:100%;min-height:40px;align-items:center;justify-content:center;gap:6px;background:rgba(127,127,127,.15);
    color:var(--primary-text-color);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
  button.w.on{background:var(--primary-color);color:var(--text-primary-color,#fff)} button.w .ws{font-weight:500} button.w .ws::before{content:'· '}
  button.w.ro{cursor:pointer} button.w[aria-disabled=true]{background:none;box-shadow:inset 0 0 0 1px var(--divider-color);color:var(--primary-text-color);cursor:default}
  button.w.on[aria-disabled=true]{box-shadow:inset 0 0 0 2px var(--primary-color)} button.w[aria-disabled=true] .ws{color:var(--primary-color)}
  button:not(.w)[aria-disabled=true]{background:none;box-shadow:inset 0 0 0 1px var(--divider-color);color:var(--secondary-text-color);cursor:default}
  .tg[aria-disabled=true]{cursor:default;outline:1px dashed var(--secondary-text-color);outline-offset:2px}
  button.mv{width:32px;height:32px;padding:0;border-radius:50%;background:none;color:var(--secondary-text-color);display:inline-flex;
    align-items:center;justify-content:center} button.mv:hover{background:rgba(127,127,127,.15);color:var(--primary-text-color)}
  button.mv:disabled{visibility:hidden} .z label{flex:1;color:var(--primary-text-color)}
  .step{display:inline-flex;align-items:center;gap:6px}
  .step button{width:30px;height:30px;padding:0;border-radius:50%;background:rgba(127,127,127,.18);color:var(--primary-text-color)}
  .step span{min-width:3.2em;text-align:center;color:var(--primary-text-color)}
  .tg{appearance:none;-webkit-appearance:none;width:36px;height:20px;border-radius:10px;border:0;padding:0;margin:0;
    background:rgba(127,127,127,.45);position:relative;cursor:pointer;flex:none}
  .tg::after{content:'';position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s}
  .tg:checked{background:var(--primary-color)} .tg:checked::after{left:18px}
  .msg{font-size:14px;min-height:1.2em} .err{color:var(--error-color)} .ok{color:var(--success-color,#43a047)}
  .warn{color:var(--warning-color)}
  .z{display:flex;gap:6px;align-items:center;margin:2px 0}
  .rows{padding:4px 16px 8px} .r{display:flex;align-items:center;gap:12px;min-height:40px}
  .msg{height:2.6em;line-height:1.3em;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;color:var(--secondary-text-color);font-size:.9em;border-top:1px solid var(--divider-color);padding-top:4px}
  .msg[data-k=err]{color:var(--error-color)} .msg[data-k=ok]{color:var(--success-color)} .msg[data-k=warn]{color:var(--warning-color)}
  .msg.top{border-top:0;border-bottom:1px solid var(--divider-color);padding:4px 0}
  .r + .r{border-top:1px solid var(--divider-color)}
  .r .n{flex:1;color:var(--secondary-text-color)} .r .ic{--mdc-icon-size:20px;color:var(--state-icon-color,var(--secondary-text-color));margin-right:-4px}
  .r .ic.on{color:var(--state-active-color,var(--primary-color))} .r .v{color:var(--primary-text-color);text-align:right}
  .r.stk{flex-direction:column;align-items:stretch;gap:2px;padding:6px 0} .r.stk .v{text-align:left;font-family:var(--code-font-family,monospace);font-size:12px;overflow-wrap:anywhere}
  .r.tap{cursor:pointer} .r input[type=text]{width:12em} .r select{max-width:16em} .r ha-selector{flex:0 1 18em;min-width:12em}
  input.bad,input:invalid{border-color:var(--error-color)}
  .h{font-size:12px;font-weight:500;letter-spacing:.04em;text-transform:uppercase;color:var(--secondary-text-color);margin:14px 0 2px}
  .h:first-child{margin-top:6px}
  .note{font-size:13px;color:var(--secondary-text-color);margin:6px 0;line-height:1.4}
  ha-alert{display:block;margin:4px 0}`;

class IrryCard extends HTMLElement {
  setConfig(c) {
    this._c = c || {};
    this._sig = '';
  }
  getCardSize() {
    return 3;
  }
  getGridOptions() {
    return { columns: 'full' };
  }
  set hass(h) {
    this._h = h;
    this._l = lang(h, this._c);
    this._m = irryModel(h, this._c.device, this._l);
    this._t = tr(this._l);
    critNotify(h, this._m, this._t, this._l);
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    if (this.busy()) return; // keep what the user is editing
    // Same states, registries, language and theme as the last signature: nothing to do. A change of the card's own
    // state clears _sig (or _seen, for the minute tick) to be looked at again.
    const seen = [
      h.states,
      h.entities,
      h.devices,
      h.services,
      h.config,
      h.locale,
      h.themes,
      this._l,
    ];
    if (this._sig && this._seen && seen.every((x, i) => x === this._seen[i])) return;
    this._seen = seen;
    const sig = this.signature();
    if (sig === this._sig) return;
    this._sig = sig;
    this.load();
    this.paint();
  }
  // Editing: focus in a text field, a select or the HA entity picker (ha-selector).
  busy() {
    const a = this.shadowRoot.activeElement;
    return !!(
      a &&
      /^(INPUT|SELECT|TEXTAREA|HA-SELECTOR)$/.test(a.tagName) &&
      a.type !== 'checkbox'
    );
  }
  load() {}
  ctx() {
    return { h: this._h, m: this._m, t: this._t, l: this._l };
  }
  noDev() {
    this.shadowRoot.innerHTML = `<ha-card><div class="wrap">${esc(this._t('x_no_dev'))}</div></ha-card>`;
  }
  more(entityId) {
    this.dispatchEvent(
      new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }),
    );
  }
}

// Status alerts in the user language (a card, so it follows the states: a strategy only regenerates on registry changes).
const BANNER_KEYS = [
  'zone_active',
  'programs_paused',
  'rain_skip_active',
  'rain_last_24h',
  'rain_skip_threshold',
  'wind_pause',
  'wind_resume',
  'wind_over_threshold',
  'time_valid',
  'weather_data',
  'weather_feed',
  'weather_battery',
  'irrigation_overlap_warning',
  'firmware_update_status',
  'wi_fi_network',
  'wi_fi_fallback_active',
  'units',
  'wind_paused_zones',
  'wind_waiting_zones',
  'wind_skip_at',
  'next_sheltered_start',
  'next_sheltered_zone',
  'problems',
  'weather_fallback',
  'weather_days_used',
];
function alerts(m, c) {
  const t = c.t,
    st = m.st,
    A = [],
    add = (type, text) => A.push([type, text]);
  if (st('zone_active') === 'unavailable') return [['error', t('offline')]];
  const L0 = irrLines(m, c, A);
  const pr = m.so('problems');
  if (pr && pr.state !== 'unknown')
    probCodes(pr.state).forEach((p) =>
      add(p === 'clock_bad' ? 'error' : 'warning', probText(m, t, c.l, p)),
    );
  const wd = st('weather_data');
  if (wd === 'missing') add('warning', t('x_wd_missing'));
  if (wd === 'fallback') {
    const u = wdUsed(m, t);
    add('info', u ? `${t('m_data')}: ${u}` : t('x_wd_fallback'));
  } // x_wd_fallback: no days and no estimated quantity to name
  const fd = st('weather_feed');
  if (fd === 'unpaired') add('warning', t('x_feed_unpaired'));
  if (fd === 'stale') add('warning', t('x_feed_stale'));
  if (st('weather_battery') === 'on') add('warning', `${t('m_batt')}: ${t('m_batt_low')}`);
  const ov = st('irrigation_overlap_warning');
  if (!pr && ov && !BAD.includes(ov)) add('info', `${t('ovl')}: ${ovlText(m, t, c.l, ov)}`);
  const fw = st('firmware_update_status') || '';
  if (/ available/.test(fw)) add('info', fwText(t, fw));
  if (st('wi_fi_fallback_active') === 'on' || st('wi_fi_network') === 'fallback')
    add('info', t('x_wifi_fb'));
  if (!A.length) return [['success', t('allok')]];
  return L0 ? A : [['info', `${t('now_run')}: —`], ...A];
}
// Irrigation lines (running zone and pause in one, rain skip, wind) into A; returns the running / pause line or null.
// The banner and the message line of the Zones card.
function irrLines(m, c, A = []) {
  const t = c.t,
    st = m.st,
    add = (type, text) => A.push([type, text]);
  const f = (k) => {
    const s = m.so(k);
    return s ? fmtState('', s, c) : '';
  };
  if (st('zone_active') === 'unavailable') {
    add('error', t('offline'));
    return null;
  }
  // Running zone and pause share one line, always there: a line added by a command would resize the banner.
  const za = st('zone_active'),
    run = za && za !== '-' && !BAD.includes(za),
    pz = st('programs_paused') === 'on';
  const L0 = pz
    ? ['warning', run ? `${t('paused')} · ${t('now_run')}: ${za}` : t('paused')]
    : run
      ? ['info', `${t('now_run')}: ${za}`]
      : null;
  if (L0) add(...L0);
  const ok = (k) => {
    const v = st(k);
    return v && !BAD.includes(v) ? v : '';
  };
  if (st('rain_skip_active') === 'on') {
    // As the device: the next start of a zone sheltered from rain, else the note when one is sheltered.
    const ns = ok('next_sheltered_start'),
      nz = +ok('next_sheltered_zone');
    const sh = m.zones.some((n) => st(`zone_${n}_sheltered_from_rain`) === 'on');
    const x =
      ns && nz
        ? t('rainskip_nx', { zone: m.label(nz), when: fmtTime(ns, c) })
        : sh
          ? t('rainskip_sh')
          : '';
    add(
      'warning',
      `${t('rainskip')}: ${f('rain_last_24h')} ≥ ${f('rain_skip_threshold')}.${x ? ' ' + x : ''}`,
    );
  }
  const wp = st('wind_pause');
  const zl = (k) =>
    ok(k)
      .split(',')
      .filter(Boolean)
      .map((z) => m.label(+z))
      .join(', ');
  if (wp === 'waiting') {
    const w = zl('wind_waiting_zones');
    add('warning', w ? `${t('ww')} · ${t('ww_zs', { list: w })}` : t('ww'));
  }
  if (wp === 'paused') {
    // Device wording: expected resume and window end, or the skip. The firmware decides the skip (D-62): Wind Resume
    // is empty when the resume falls at or after the window end.
    const rs = ok('wind_resume'),
      sk = ok('wind_skip_at'),
      now = Date.now(),
      A = [t('wp')];
    const r = rs ? Math.max(0, Math.ceil((new Date(rs) - now) / 60000)) : null;
    const e = sk ? Math.max(0, Math.floor((new Date(sk) - now) / 60000)) : null;
    if (r == null && e != null) A.push(t('wp_skip', { time: fmtTime(sk, c) }));
    else if (r != null)
      A.push(
        t('wp_res', { time: fmtTime(rs, c), dur: fmin(t, r) }) +
          (e != null ? ` · ${t('wp_win', { time: fmtTime(sk, c) })}` : ''),
      );
    const p = zl('wind_paused_zones'),
      w = zl('wind_waiting_zones');
    if (p) A.push(t('wp_zs', { list: p }));
    if (w) A.push(t('ww_zs', { list: w }));
    add('warning', A.join(' · '));
  }
  if (st('wind_over_threshold') === 'on' && wp === 'off') add('info', t('wind_over_nx'));
  return L0;
}
class IrryBannerCard extends IrryCard {
  connectedCallback() {
    this._tick = setInterval(() => {
      if (this._h) {
        this._seen = null;
        this.hass = this._h;
      }
    }, 60e3);
  }
  disconnectedCallback() {
    clearInterval(this._tick);
  }
  signature() {
    const m = this._m;
    if (!m) return 'none';
    // The wind pause minutes count down: the minute is part of the signature while paused.
    return JSON.stringify([
      this._l,
      m.imp,
      m.zones.map(m.label),
      m.zones.map((n) => m.st(`zone_${n}_sheltered_from_rain`)),
      m.st('wind_pause') === 'paused' ? Math.floor(Date.now() / 60000) : 0,
      BANNER_KEYS.map((k) => {
        const s = m.so(k);
        return s && [s.state, s.attributes.unit_of_measurement];
      }),
    ]);
  }
  paint() {
    if (!this._m) return this.noDev();
    this.shadowRoot.innerHTML = `<style>${CSS}</style>${alerts(this._m, this.ctx())
      .map(([type, text]) => `<ha-alert alert-type="${type}">${esc(text)}</ha-alert>`)
      .join('')}`;
  }
}

// Conditional row (only: { entity, state }): shown while that entity has that state (or one of a list).
function rowShown(h, row) {
  return !row.only || [].concat(row.only.state).includes((h.states[row.only.entity] || {}).state);
}
// Rows: { entity, name, fmt, edit, hide_empty, ref, refs, confirm } or { head }.
// Read-only rows open the HA more-info dialog; edit rows write with the entity's own service.
// A toggle keeps the requested state until the entity reports it, at most PEND_MS (as PEND in the device UI).
const PEND_MS = 10e3,
  ERR_MS = 3e3;
const EMPTY = (v) => !v || v === '-' || BAD.includes(v);
class IrryRowsCard extends IrryCard {
  getCardSize() {
    return 1 + ((this._c && this._c.rows) || []).length;
  }
  // Pending toggles: dropped once the entity has the requested state, or after PEND_MS.
  settle() {
    const pd = this._pd || {},
      now = Date.now();
    for (const [e, x] of Object.entries(pd))
      if ((this._h.states[e] || {}).state === x.v || now - x.at >= (this._pms || PEND_MS))
        delete pd[e];
    return pd;
  }
  signature() {
    if (!this._m) return 'none';
    const h = this._h,
      ids = [],
      pd = this.settle();
    for (const r of this._c.rows || [])
      ids.push(
        r.entity,
        r.ref,
        r.only && r.only.entity,
        ...(r.refs || []),
        r.ctl && r.ctl.entity,
        r.dash_by && r.dash_by.entity,
      );
    // irr: the irrigation lines of the banner (minute: the wind resume countdown).
    if (this._c.irr)
      ids.push(
        ...BANNER_KEYS.map(this._m.E),
        ...this._m.zones.map((n) => this._m.E(`zone_${n}_sheltered_from_rain`)),
      );
    return JSON.stringify([
      this._l,
      this._m.imp,
      this._m.zones.map(this._m.label),
      this._err || '',
      this._why || '',
      this._whyK || '',
      this._ok || '',
      pd,
      this._c.irr && this._m.st('wind_pause') === 'paused' ? Math.floor(Date.now() / 60000) : 0,
      ids.map((i) => {
        const s = i && h.states[i];
        return s && [s.state, s.attributes.unit_of_measurement];
      }),
    ]);
  }
  paint() {
    const r = this.shadowRoot,
      c = this.ctx(),
      t = this._t,
      h = this._h;
    if (!this._m) return this.noDev();
    const avail = (row) => ((h.states[row.ref] || {}).state || '').match(/^(\S+) available/);
    const list = (this._c.rows || [])
      .map((row, i) => ({ row, i, s: row.entity && h.states[row.entity] }))
      .filter(({ row }) => rowShown(h, row))
      .filter(
        ({ row, s }) =>
          row.head || row.note || row.value || (s && !(row.hide_empty && EMPTY(s.state))),
      )
      .filter(({ row }) => row.fmt !== 'fwgo' || avail(row));
    const html = [];
    list.forEach(({ row, i, s }, j) => {
      if (row.head) {
        if (list[j + 1] && !list[j + 1].row.head)
          html.push(`<div class="h">${esc(row.head)}</div>`);
        return;
      }
      if (row.note) {
        html.push(`<div class="note">${esc(row.note)}</div>`);
        return;
      }
      if (row.value) {
        html.push(
          `<div class="r"><span class="n">${esc(row.name)}</span><span class="v">${esc(row.value)}</span></div>`,
        );
        return;
      }
      const dom = row.entity.split('.')[0];
      const name = row.fmt === 'fwgo' ? t('fwn_go', { ver: avail(row)[1] }) : row.name;
      if (row.wide) {
        html.push(`<div class="r wide">${this.wide(dom, row, s, i, name)}</div>`);
        return;
      }
      const ctl = row.edit ? this.control(dom, row, s, i, name) : null;
      html.push(
        ctl
          ? `<div class="r"><span class="n">${dom === 'button' ? '' : esc(name)}</span>${ctl}</div>`
          : `<div class="r tap${row.fmt === 'fp' ? ' stk' : ''}" data-more="${esc(row.entity)}">${row.icon ? `<ha-icon class="ic${s.state === 'on' ? ' on' : ''}" icon="${esc(row.icon[s.state === 'on' ? 0 : 1])}"></ha-icon>` : ''}<span class="n">${esc(name)}</span><span class="v">${esc(((x) => ((row.dash && (EMPTY(s.state) || x === '-')) || (row.dash_by && (h.states[row.dash_by.entity] || {}).state === row.dash_by.state) ? '—' : x))(fmtState(row.fmt, s, c, row)))}</span></div>`,
      );
    });
    // Message line, reserved (empty) on cards that write: the card keeps its height. Refusal, then the
    // confirmation of a button (row.ok), then (irr) the irrigation lines of the banner. msg_top: above the rows.
    const il = [];
    if (this._c.irr) irrLines(this._m, c, il);
    // A control running on the device (find:on): its answer while it runs.
    const run = (this._c.rows || []).find(
      (x) => x.ok && x.ctl && ctlCode((h.states[x.ctl.entity] || {}).state, x.ctl.c) === 'on',
    );
    const ok = this._ok || (run && run.ok);
    const [mk, mt] = this._err
      ? ['err', this._err]
      : this._why
        ? [this._whyK || 'warn', this._why]
        : ok
          ? ['ok', ok]
          : il.length
            ? [il.some(([y]) => y !== 'info') ? 'warn' : 'info', il.map(([, x]) => x).join(' · ')]
            : ['', ''];
    const msg =
      this._c.irr || (this._c.rows || []).some((x) => x.edit)
        ? `<div class="msg${this._c.msg_top ? ' top' : ''}" data-k="${mk}" role="status" title="${esc(mt)}">${esc(mt)}</div>`
        : '';
    const top = this._c.msg_top ? msg : '',
      bot = this._c.msg_top ? '' : msg;
    r.innerHTML = `<style>${CSS}</style><ha-card>${this._c.title ? `<h1 class="card-header">${esc(this._c.title)}</h1>` : ''}<div class="rows">${top}${html.join('')}${bot}</div></ha-card>`;
    r.querySelectorAll('[data-more]').forEach((el) =>
      el.addEventListener('click', () => this.more(el.dataset.more)),
    );
    // Long press (or right click) on a full-width switch: its history; the click that follows is not a command.
    r.querySelectorAll('[data-lp]').forEach((el) => {
      let tm = 0;
      const stop = () => clearTimeout(tm);
      el.addEventListener('pointerdown', () => {
        stop();
        this._lp = false;
        tm = setTimeout(() => {
          this._lp = true;
          this.more(el.dataset.lp);
        }, LONG_MS);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((x) => el.addEventListener(x, stop));
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        stop();
        this.more(el.dataset.lp);
      });
    });
    r.querySelectorAll('[data-i]').forEach((el) => {
      const row = this._c.rows[+el.dataset.i];
      // Full-width switch: a button whose press asks the other state (aria-pressed = the state shown).
      if (el.dataset.w)
        el.addEventListener('click', () => {
          if (this._lp) {
            this._lp = false;
            return;
          }
          this.write(row, {
            checked: el.getAttribute('aria-pressed') !== 'true',
            blur: () => el.blur(),
          });
        });
      else if (el.classList.contains('tg')) {
        // Inert toggle: the tap does not move it (preventDefault), its reason is shown.
        el.addEventListener('click', (e) => {
          const s = this._h.states[row.entity],
            p = this._pd && this._pd[row.entity],
            why = s && this.inert(row, p ? { ...s, state: p.v } : s);
          if (why) {
            e.preventDefault();
            this.deny(row, why);
          }
        });
        el.addEventListener('change', () => this.write(row, el));
      } else
        el.addEventListener(el.tagName === 'BUTTON' ? 'click' : 'change', () =>
          this.write(row, el),
        );
    });
    // Entity picker of HA (ha-selector, loaded by the HA frontend) in place of a text field.
    r.querySelectorAll('[data-pk]').forEach((el) => {
      const row = this._c.rows[+el.dataset.pk],
        s = h.states[row.entity],
        p = document.createElement('ha-selector');
      p.hass = h;
      p.selector = { entity: { domain: row.pick } };
      p.value = BAD.includes(s.state) ? '' : s.state;
      p.addEventListener('value-changed', (e) =>
        this.write(row, { value: (e.detail && e.detail.value) || '', blur() {} }),
      );
      el.replaceWith(p);
    });
  }
  // Inert: the firmware blocks the row's control (off_on: only while the switch is off, the closing is always
  // allowed). The reason (truthy) or ''.
  inert(row, v) {
    if (!row.ctl || (row.off_on && v && v.state === 'on')) return '';
    return ctlWhy(
      this._t,
      row.ctl.c,
      ctlCode((this._h.states[row.ctl.entity] || {}).state, row.ctl.c),
    );
  }
  // Tap on an inert control: its reason in the message line for ERR_MS, no command.
  deny(row, why) {
    // A full-width switch: its history is on the long press.
    const lp =
      row.wide && /^(switch|input_boolean)\./.test(row.entity) ? ` · ${this._t('x_why_hist')}` : '';
    const msg = (this._why = `${row.name || row.entity}: ${why}${lp}`);
    this._whyK =
      row.ctl && CTLE.includes(ctlCode((this._h.states[row.ctl.entity] || {}).state, row.ctl.c))
        ? 'err'
        : 'warn';
    this._sig = '';
    this.hass = this._h;
    setTimeout(() => {
      if (this._why === msg) {
        this._why = '';
        this._sig = '';
        if (this._h) this.hass = this._h;
      }
    }, this._ems || ERR_MS);
  }
  // Full-width button: a press (button, filled while it can act), a switch with its state on the button (filled while
  // on), or a read-only state (tap = history). Inert: aria-disabled (outlined, readable), a tap says why, long press
  // = history; unavailable: disabled.
  wide(dom, row, s, i, name) {
    const t = this._t,
      una = s.state === 'unavailable';
    if (dom === 'button') {
      const ia = !una && this.inert(row, s);
      return `<button class="w${ia || una ? '' : ' on'}" data-i="${i}"${una ? ' disabled' : ia ? ' aria-disabled="true"' : ''}>${esc(name)}</button>`;
    }
    const p = this._pd && this._pd[row.entity],
      v = p ? { ...s, state: p.v } : s,
      on = v.state === 'on',
      st = row.st || [t('vp_on'), t('vp_off')];
    const txt = BAD.includes(v.state) ? t('x_unav') : on ? st[0] : st[1];
    const sw = row.edit && (dom === 'switch' || dom === 'input_boolean'),
      off = sw && (una || this.inert(row, v));
    const act = sw
      ? `data-i="${i}" data-w="1" data-lp="${esc(row.entity)}"`
      : `data-more="${esc(row.entity)}"`;
    return (
      `<button class="w${on ? ' on' : ''}${sw ? '' : ' ro'}" ${act} aria-pressed="${on}"${off ? ' aria-disabled="true"' : ''}>` +
      `<span>${esc(name)}</span><span class="ws">${esc(txt)}</span></button>`
    );
  }
  // Writable control for the row, or null (read-only domain).
  control(dom, row, s, i, name) {
    const a = s.attributes,
      t = this._t,
      dis = s.state === 'unavailable' ? ' disabled' : '';
    if (dom === 'switch' || dom === 'input_boolean') {
      const p = this._pd && this._pd[row.entity],
        v = p ? { ...s, state: p.v } : s;
      return (
        `${row.fmt ? `<span class="v">${esc(fmtState(row.fmt, v, this.ctx(), row))}</span>` : ''}` +
        `<input class="tg" type="checkbox" data-i="${i}"${v.state === 'on' ? ' checked' : ''}${dis || (this.inert(row, v) ? ' aria-disabled="true"' : '')}>`
      );
    }
    if (dom === 'select') {
      const tx = (x) => (OPT[row.fmt] && OPT[row.fmt][x] ? t(OPT[row.fmt][x]) : x);
      const o = (a.options || []).map(
        (x) =>
          `<option value="${esc(x)}"${x === s.state ? ' selected' : ''}>${esc(tx(x))}</option>`,
      );
      return `<select data-i="${i}"${dis || (this.inert(row, s) ? ' aria-disabled="true"' : '')}>${o.join('')}</select>`;
    }
    if (dom === 'text') {
      if (
        row.pick &&
        typeof customElements !== 'undefined' &&
        customElements.get('ha-selector') &&
        !dis
      )
        return `<span data-pk="${i}"></span>`;
      return (
        `<input type="text" data-i="${i}" maxlength="${a.max || 255}" value="${esc(BAD.includes(s.state) ? '' : s.state)}"` +
        `${row.pat ? ` pattern="${esc(row.pat)}" spellcheck="false" autocapitalize="off" title="${esc(t('x_bad_ent'))}"` : ''}${dis}>`
      );
    }
    if (dom === 'number') {
      // int: whole numbers in the device unit (wind thresholds in km/h or mph), written back on the entity step.
      const v = parseFloat(s.state),
        u = a.unit_of_measurement,
        x = devValue(v, u, this._m.imp),
        whole = row.int && x;
      const show = x ? String(+x[0].toFixed(whole ? 0 : x[2])) : isNaN(v) ? '' : String(v);
      return `<label><input type="number" step="${whole ? 1 : 'any'}" data-i="${i}" value="${esc(show)}"${dis}> ${esc(x ? x[1] : u || '')}</label>`;
    }
    if (dom === 'button') {
      return `<button data-i="${i}"${dis || (this.inert(row, s) ? ' aria-disabled="true"' : '')}>${esc(name)}</button>`;
    }
    if (dom === 'time')
      return `<input type="time" data-i="${i}" value="${esc(/^\d\d:\d\d/.test(s.state) ? s.state.slice(0, 5) : '')}"${dis}>`;
    return null;
  }
  async write(row, el) {
    // The reason is shown in the card: HA's own toast (notifyOnError, 5th argument) stays off.
    const h = this._h,
      call = (d, sv, data, tg) => h.callService(d, sv, data, tg, false),
      s = h.states[row.entity],
      dom = row.entity.split('.')[0],
      target = { entity_id: row.entity };
    // An inert control sends nothing: its reason in the message line.
    const why = s && this.inert(row, s);
    if (why) {
      el.blur();
      this.deny(row, why);
      return;
    }
    this._err = '';
    this._ok = '';
    this._why = '';
    try {
      // Zone N Manual: always the zone action, which answers why an opening is refused.
      const za = row.zone && this._m && this._m.action('zone');
      if (row.zone && !za) throw new Error(this._t('x_no_svc'));
      if (za || dom === 'switch' || dom === 'input_boolean') {
        // Requested state shown at once and kept until the entity reports it (or PEND_MS, then the real state).
        const e = row.entity,
          at = Date.now();
        (this._pd = this._pd || {})[e] = { v: el.checked ? 'on' : 'off', at };
        setTimeout(
          () => {
            if (this._pd[e] && this._pd[e].at === at) {
              this._sig = '';
              if (this._h) this.hass = this._h;
            }
          },
          (this._pms || PEND_MS) + 50,
        );
      }
      if (za) await call('esphome', za, { zone: row.zone, on: !!el.checked });
      else if (dom === 'switch' || dom === 'input_boolean')
        await call(dom, el.checked ? 'turn_on' : 'turn_off', {}, target);
      else if (dom === 'select')
        await call('select', 'select_option', { option: el.value }, target);
      else if (dom === 'text') {
        if (row.pat && el.value && !new RegExp(row.pat).test(el.value)) {
          if (el.classList) el.classList.add('bad');
          return;
        }
        await call('text', 'set_value', { value: el.value }, target);
      } else if (dom === 'time') {
        if (el.value)
          await call('time', 'set_value', { time: `${el.value.slice(0, 5)}:00` }, target);
      } else if (dom === 'button') {
        if (row.confirm && !window.confirm(row.confirm)) return;
        await call('button', 'press', {}, target);
        // A visible answer for a press whose effect may not show at once (Ignore Wind, Find Device), gone after
        // ERR_MS (Find Device: then kept while the firmware says it runs).
        if (row.ok) {
          const ok = (this._ok = row.ok);
          setTimeout(() => {
            if (this._ok === ok) {
              this._ok = '';
              this._sig = '';
              if (this._h) this.hass = this._h;
            }
          }, this._ems || ERR_MS);
        }
      } else if (dom === 'number') {
        // Shown in the device unit, written in the entity's own unit, on its step and within its range.
        const a = s.attributes,
          u = a.unit_of_measurement,
          x = devValue(parseFloat(s.state), u, this._m.imp);
        let v = parseFloat(String(el.value).replace(',', '.'));
        if (isNaN(v)) throw new Error('number');
        if (x) v = toUnit(v, x[1], u);
        const step = a.step || 1;
        v = Math.min(a.max ?? v, Math.max(a.min ?? v, Math.round(v / step) * step));
        await call('number', 'set_value', { value: +v.toFixed(6) }, target);
      }
    } catch (e) {
      // Refused or invalid: the reason above the rows, and the device value again.
      if (this._pd) delete this._pd[row.entity];
      const msg =
        (this._err = `${row.name || row.entity}: ${errText(this._m, this._t, this._l, e)}`);
      // Gone after ERR_MS, unless a newer error replaced it.
      setTimeout(() => {
        if (this._err === msg) {
          this._err = '';
          this._sig = '';
          if (this._h) this.hass = this._h;
        }
      }, this._ems || ERR_MS);
    }
    el.blur();
    // Repaint from the newest hass: the new state may have arrived while the call was running.
    this._sig = '';
    this.hass = this._h;
  }
}

// Slot values from the entities of zone n, slot s.
function slotFrom(m, n, s) {
  const p = `zone_${n}_s${s}_`,
    st = (k) => m.st(p + k);
  const dmS = m.so(p + 'days_mode');
  const dmi = dmS && dmS.attributes.options ? dmS.attributes.options.indexOf(dmS.state) : 0;
  const num = (k, d) => {
    const v = parseFloat(st(k));
    return isNaN(v) ? d : Math.round(v);
  };
  const from = st('every_n_from'),
    start = st('start');
  return {
    start: /^\d\d:\d\d/.test(start || '') ? start.slice(0, 5) : '06:00',
    duration: num('duration', 0),
    enabled: st('enable') === 'on',
    mode: MODES[dmi] || 'week',
    days: DAYS.filter((d, i) => st(`${i + 1}_${d}`) === 'on'),
    every_n: num('every_n_days', 2),
    from: from && !BAD.includes(from) ? from : '',
  };
}

// Common parts of the slot and Rapid cards: fields of one slot, wiring, messages, the esphome actions.
class IrryEditCard extends IrryCard {
  setConfig(c) {
    super.setConfig(c);
    this._pend = new Set();
    this._tm = {};
    this._hold = 0;
    this._msgs = {};
  }
  busy() {
    if (super.busy() || this._busy || this._pend.size) return true;
    if (Date.now() < this._hold) {
      // the entities of one write arrive one by one: repaint once they are all in
      clearTimeout(this._ht);
      this._ht = setTimeout(
        () => {
          this.hass = this._h;
        },
        this._hold - Date.now() + 50,
      );
      return true;
    }
    return false;
  }
  // Start, duration, days mode, then the week days or every N days from a date.
  fields(v, key) {
    const t = this._t,
      dn = dayNames(this._l, 'narrow'),
      full = dayNames(this._l, 'long');
    const md = MODES.map(
      (x) => `<option value="${x}"${v.mode === x ? ' selected' : ''}>${esc(t('dm_' + x))}</option>`,
    ).join('');
    const step = (f, val, unit) =>
      `<span class="step"><button data-k="${key}" data-f="${f}" data-d="-1">−</button>` +
      `<span>${val} ${esc(unit)}</span><button data-k="${key}" data-f="${f}" data-d="1">+</button></span>`;
    const days =
      v.mode !== 'week'
        ? ''
        : `<div class="days">${DAYS.map(
            (d, i) =>
              `<button class="day${v.days.includes(d) ? ' on' : ''}" data-k="${key}" data-day="${d}" title="${esc(full[i])}">${esc(dn[i])}</button>`,
          ).join('')}` +
          `<button class="day all${v.days.length === 7 ? ' on' : ''}" data-k="${key}" data-day="all">${esc(t('all'))}</button></div>`;
    const every =
      v.mode !== 'every'
        ? ''
        : `<div class="row">
      <label>${esc(t('every_n'))} ${step('every_n', v.every_n, t('days_u'))}</label>
      <label>${esc(t('from'))} <input type="date" data-k="${key}" data-f="from" value="${esc(v.from)}"></label></div>`;
    return `<div class="row">
      <label>${esc(t('start'))} <input type="time" data-k="${key}" data-f="start" value="${esc(v.start)}"></label>
      <label>${esc(this._durLbl || t('dur'))} ${step('duration', v.duration, 'min')}</label>${this.est ? this.est(v) : ''}</div>
      <div class="row"><label>${esc(t('days'))} <select data-k="${key}" data-f="mode">${md}</select></label></div>${days}${every}`;
  }
  // Wires the controls of fields(): writes into this.val(key), then this.changed(key, repaint).
  wire() {
    const r = this.shadowRoot;
    // Step limits from the firmware's slot number entities (min/max attributes, D-91): no copy of the numbers
    // here. While the attributes are not loaded the steps do nothing.
    const ENT = { duration: 'duration', every_n: 'every_n_days' },
      lim = (f) => {
        const s = this._m && this._m.so(`zone_1_s1_${ENT[f]}`),
          a = s && s.attributes;
        return a && isFinite(a.min) && isFinite(a.max) ? [+a.min, +a.max] : null;
      };
    r.querySelectorAll('input[data-f], select[data-f]').forEach((el) => {
      el.addEventListener('change', () => {
        const v = this.val(el.dataset.k),
          f = el.dataset.f;
        v[f] = el.type === 'checkbox' ? el.checked : el.value;
        this.changed(el.dataset.k, f === 'mode' || f === 'enabled');
      });
    });
    r.querySelectorAll('button[data-d]').forEach((el) =>
      el.addEventListener('click', () => {
        const v = this.val(el.dataset.k),
          f = el.dataset.f,
          lh = lim(f);
        if (!lh) return;
        const [lo, hi] = lh;
        v[f] = Math.min(hi, Math.max(lo, (+v[f] || 0) + +el.dataset.d));
        this.changed(el.dataset.k, true);
      }),
    );
    r.querySelectorAll('button.day').forEach((el) =>
      el.addEventListener('click', () => {
        const v = this.val(el.dataset.k),
          d = el.dataset.day;
        if (d === 'all') v.days = v.days.length === 7 ? [] : DAYS.slice();
        else v.days = DAYS.filter((x) => (x === d) !== v.days.includes(x));
        this.changed(el.dataset.k, true);
      }),
    );
  }
  changed(key, repaint) {
    if (repaint) this.paint();
  }
  msg(key, text, cls = '') {
    this._msgs[key] = { text, cls };
    const el = this.shadowRoot.querySelector(`.msg[data-k="${key}"]`);
    if (el) {
      el.textContent = text;
      el.className = `msg ${cls}`;
    }
  }
  msgHtml(key) {
    const x = this._msgs[key] || {};
    return `<div class="msg ${x.cls || ''}" data-k="${key}">${esc(x.text || '')}</div>`;
  }
  async call(act, data, key, okText) {
    const name = this._m && this._m.action(act);
    if (!name) {
      this.msg(key, this._t('x_no_svc'), 'err');
      return false;
    }
    this._busy = true;
    this.msg(key, this._t('x_saving'));
    try {
      await this._h.callService('esphome', name, data);
      this.msg(key, okText, 'ok');
      setTimeout(() => {
        if ((this._msgs[key] || {}).text === okText) this.msg(key, '');
      }, 3000);
      return true;
    } catch (e) {
      this.msg(key, errText(this._m, this._t, this._l, e), 'err');
      return false;
    } finally {
      this._busy = false;
      this._sig = '';
      this._hold = Date.now() + 1500;
      this.busy();
    }
  }
}

// The three slots of one zone, each saved as soon as it changes with esphome.<node>_set_slot
// (atomic, the 3-zone rule checked by the firmware; refused -> the card shows the device values again).
// Today's zone factor (%) while the method adapts the durations, else null.
function zoneFactor(m, n) {
  const meth = m.st('irrigation_method'),
    f = parseFloat(m.st(`zone_${n}_irrigation_factor`));
  if (
    !meth ||
    meth === METH_NONE ||
    BAD.includes(meth) ||
    m.st(`zone_${n}_plant_type`) === 'Not adapted' ||
    isNaN(f)
  )
    return null;
  return f;
}
// Adapted minutes of a programmed duration d at factor f (%): it7::met_dur (src/met.h), at least 1 min.
// Copy of a firmware rule (HA has the factor entity, not the device's minutes): parity cases in ha/test.
function adaptMin(d, f) {
  return f == null || !(d > 0) ? d : Math.max(1, Math.round((d * f) / 100));
}
class IrrySlotCard extends IrryEditCard {
  setConfig(c) {
    super.setConfig(c);
    this._open = new Set();
  }
  factor() {
    return zoneFactor(this._m, this._c.zone);
  }
  est(v) {
    const f = this.factor();
    return f == null || !v.duration
      ? ''
      : `<span class="est">${esc(this._t('x_today_est', { min: adaptMin(v.duration, f) }))}</span>`;
  }
  signature() {
    const m = this._m,
      n = this._c.zone;
    if (!m) return 'none';
    return JSON.stringify([
      this._l,
      m.label(n),
      [1, 2, 3].map((s) => slotFrom(m, n, s)),
      this.factor(),
    ]);
  }
  load() {
    this._v = this._m ? [1, 2, 3].map((s) => slotFrom(this._m, this._c.zone, s)) : [];
  }
  val(k) {
    return this._v[+k];
  }
  // One line per slot (title, days, switch); a tap opens the fields of an enabled slot.
  paint() {
    const t = this._t,
      r = this.shadowRoot,
      l = this._l;
    if (!this._m) return this.noDev();
    const dn = dayNames(l);
    const when = (v) =>
      v.mode === 'week'
        ? v.days.length === 7
          ? t('all')
          : v.days.map((d) => dn[DAYS.indexOf(d)]).join(' ')
        : v.mode === 'every'
          ? `${t('dm_every')} (${v.every_n})`
          : t('dm_' + v.mode);
    const sl = this._v
      .map((v, i) => {
        const open = v.enabled && this._open.has(i);
        return (
          `<div class="slot${v.enabled ? '' : ' off'}${open ? ' open' : ''}">
      <div class="sh" data-open="${i}">${v.enabled ? '<span class="cv">›</span>' : ''}<span class="b">${esc(t('slot'))} ${i + 1}` +
          `${v.enabled ? ` · ${esc(v.start)} · ${v.duration} min <span class="sub">· ${esc(when(v))}</span>` : ''}</span>
        <input class="tg" type="checkbox" data-k="${i}" data-f="enabled" title="${esc(t('active'))}"${v.enabled ? ' checked' : ''}></div>
      ${open ? `<div class="body">${this.fields(v, i)}</div>` : ''}${this.msgHtml(i)}</div>`
        );
      })
      .join('');
    r.innerHTML = `<style>${CSS}</style><ha-card><div class="wrap" style="padding-top:12px">${sl}</div></ha-card>`;
    this.wire();
    r.querySelectorAll('[data-open]').forEach((el) =>
      el.addEventListener('click', (e) => {
        if (e.target && e.target.classList && e.target.classList.contains('tg')) return;
        const i = +el.dataset.open;
        if (this._open.has(i)) this._open.delete(i);
        else this._open.add(i);
        this.paint();
      }),
    );
  }
  // Clicks and edits close together make one write; a slot switched on opens.
  changed(i, repaint) {
    if (this._v[+i].enabled) this._open.add(+i);
    super.changed(i, repaint);
    this._pend.add(i);
    clearTimeout(this._tm[i]);
    this._tm[i] = setTimeout(() => {
      this._pend.delete(i);
      this.save(+i);
    }, 800);
  }
  save(i) {
    const v = this._v[i],
      t = this._t;
    if (v.mode === 'week' && v.enabled && !v.days.length) {
      this.msg(i, t('pick_day'), 'err');
      return;
    }
    this.call(
      'set_slot',
      {
        zone: this._c.zone,
        slot: i + 1,
        start: v.start,
        duration: v.duration,
        enabled: v.enabled,
        mode: v.mode,
        days: v.mode === 'week' ? v.days.join(',') : '',
        every_n: v.mode === 'every' ? v.every_n : 0,
        from: v.mode === 'every' ? v.from : '',
      },
      i,
      t('saved'),
    );
  }
}

// Rapid: one slot, same start and duration, zones one after another (esphome.<node>_rapid).
class IrryRapidCard extends IrryEditCard {
  setConfig(c) {
    super.setConfig(c);
    this._slot = 1;
    this._edit = false;
  }
  signature() {
    const m = this._m;
    return m
      ? JSON.stringify([
          this._l,
          this._slot,
          this._rk,
          m.zones.map((n) => [m.label(n), slotFrom(m, n, this._slot)]),
        ])
      : 'none';
  }
  // Rapid flag per slot from the firmware (get prog rk, it7::rapid_kind: 0 empty, 1 uniform, 2 mixed), fetched again
  // when a slot or the Sequence Order changes; an error leaves no flag until the next change.
  prog() {
    const m = this._m;
    if (!m || !m.action('get')) return;
    const key = JSON.stringify([
      m.zones.map((n) => [1, 2, 3].map((s) => slotFrom(m, n, s))),
      m.st('sequence_order'),
    ]);
    if (key === this._pk) return;
    this._pk = key;
    irryGet(this._h, m, 'prog', 0)
      .then(
        (j) => {
          this._rk = j && Array.isArray(j.rk) ? j.rk : null;
        },
        () => {
          this._rk = null;
        },
      )
      .finally(() => {
        this._sig = '';
        if (this._h) this.hass = this._h;
      });
  }
  // From the slot as it is now: the enabled zones by start time, the first one's start / duration / days.
  // With a draft (_edit) only the zone list follows the device (a zone gone or added: R8 Mode); labels, the
  // unavailable state and the rest repaint from the new states without losing what the user set.
  load() {
    const m = this._m;
    if (!m) return;
    this.prog();
    if (this._edit && this._v) {
      this._order = [
        ...this._order.filter((n) => m.zones.includes(n)),
        ...m.zones.filter((n) => !this._order.includes(n)),
      ];
      this._inc = new Set([...this._inc].filter((n) => m.zones.includes(n)));
      return;
    }
    const zs = m.zones.map((n) => ({ n, v: slotFrom(m, n, this._slot) }));
    const on = zs
      .filter((z) => z.v.enabled && z.v.duration > 0)
      .sort((a, b) => a.v.start.localeCompare(b.v.start));
    const f = (on[0] || zs[0]).v;
    this._v = {
      start: f.start,
      duration: on.length ? f.duration : 10,
      mode: f.mode,
      days: f.days.length ? f.days : DAYS.slice(),
      every_n: f.every_n,
      from: f.from,
    };
    this._durLbl = this._t('dur_zone');
    this._order = [...on.map((z) => z.n), ...zs.filter((z) => !on.includes(z)).map((z) => z.n)];
    this._inc = new Set(on.length ? on.map((z) => z.n) : m.zones);
    this._off = new Set();
  }
  kind() {
    const k = this._rk ? this._rk[this._slot - 1] : null;
    return k == null
      ? ''
      : `<span class="${k === 1 ? 'ok' : ''}">${esc(this._t([K('empty'), K('uni'), K('mixed')][k] || K('mixed')))}</span>`;
  }
  val() {
    return this._v;
  }
  changed(key, repaint) {
    this._edit = true;
    super.changed(key, repaint);
  }
  paint() {
    const t = this._t,
      r = this.shadowRoot,
      m = this._m;
    if (!m) return this.noDev();
    const so = [1, 2, 3]
      .map(
        (s) =>
          `<option value="${s}"${s === this._slot ? ' selected' : ''}>${esc(t('slot'))} ${s}</option>`,
      )
      .join('');
    // Order buttons: move the zone one place up / down (hidden where it cannot move).
    const last = this._order.length - 1;
    const mv = (i, d, k, path) =>
      `<button class="mv" data-mv="${i}" data-d="${d}"${(d < 0 ? !i : i === last) ? ' disabled' : ''}` +
      ` title="${esc(t(k))}" aria-label="${esc(t(k))}"><svg viewBox="0 0 24 24" width="20" height="20"><path d="${path}" fill="currentColor"/></svg></button>`;
    const zl = this._order
      .map(
        (n, i) => `<div class="z">
      <label><input type="checkbox" data-zone="${n}"${this._inc.has(n) ? ' checked' : ''}> ${esc(m.label(n))}</label>
      ${mv(i, -1, K('up'), 'M7 14l5-5 5 5z')}${mv(i, 1, K('x_down'), 'M7 10l5 5 5-5z')}</div>`,
      )
      .join('');
    const off = [1, 2, 3]
      .filter((s) => s !== this._slot)
      .map(
        (s) =>
          `<label><input type="checkbox" data-off="${s}"${this._off.has(s) ? ' checked' : ''}> ${esc(t('turn_off_slot', { slot: s }))}</label>`,
      )
      .join('');
    r.innerHTML = `<style>${CSS}</style><ha-card><div class="wrap" style="padding-top:16px">
      <div class="row"><select data-slot>${so}</select>${this.kind()}</div>
      ${this.fields(this._v, 'r')}
      <div class="row"><span class="b">${esc(t('seq_hdr'))}</span></div>${zl}
      <div class="row">${off}</div>
      <div class="row"><button data-go>${esc(t('apply', { slot: this._slot }))}</button></div>${this.msgHtml('r')}</div></ha-card>`;
    this.wire();
    r.querySelector('[data-slot]').addEventListener('change', (e) => {
      this._slot = +e.target.value;
      this._edit = false;
      this._sig = '';
      this.hass = this._h;
    });
    r.querySelectorAll('[data-zone]').forEach((el) =>
      el.addEventListener('change', () => {
        if (el.checked) this._inc.add(+el.dataset.zone);
        else this._inc.delete(+el.dataset.zone);
        this._edit = true;
      }),
    );
    r.querySelectorAll('[data-mv]').forEach((el) =>
      el.addEventListener('click', () => {
        const i = +el.dataset.mv,
          j = i + +el.dataset.d,
          o = this._order;
        [o[j], o[i]] = [o[i], o[j]];
        this._edit = true;
        this.paint();
      }),
    );
    r.querySelectorAll('[data-off]').forEach((el) =>
      el.addEventListener('change', () => {
        if (el.checked) this._off.add(+el.dataset.off);
        else this._off.delete(+el.dataset.off);
        this._edit = true;
      }),
    );
    r.querySelector('[data-go]').addEventListener('click', () => this.go());
  }
  async go() {
    const v = this._v,
      t = this._t,
      zs = this._order.filter((n) => this._inc.has(n));
    if (!zs.length) {
      this.msg('r', t('pick_zone'), 'err');
      return;
    }
    if (v.mode === 'week' && !v.days.length) {
      this.msg('r', t('pick_day'), 'err');
      return;
    }
    const ok = await this.call(
      'rapid',
      {
        slot: this._slot,
        start: v.start,
        duration: v.duration,
        mode: v.mode,
        days: v.mode === 'week' ? v.days.join(',') : '',
        every_n: v.mode === 'every' ? v.every_n : 0,
        from: v.mode === 'every' ? v.from : '',
        zones: zs.join(','),
        off_slots: [...this._off].sort().join(','),
      },
      'r',
      t('applied', { slot: this._slot, count: zs.length }),
    );
    if (ok) this._edit = false;
  }
}

// ---------------------------------------------------------------- cards that read the "get" action
// Cache per card: { j, at, busy }; a reply repaints the card. Errors keep the last reply.
const GET_RETRY = 60e3;
class IrryGetCard extends IrryCard {
  setConfig(c) {
    super.setConfig(c);
    this._d = {};
    this._ver = 0;
  }
  // Every minute: the day may have changed (signature), and errors are retried.
  connectedCallback() {
    this._tick = setInterval(() => {
      if (this._h) {
        this._seen = null;
        this.hass = this._h;
      }
    }, 60e3);
  }
  disconnectedCallback() {
    clearInterval(this._tick);
  }
  // Reply of get what/arg, fetched when older than maxAge ms (Infinity: once); undefined while loading.
  got(what, arg, maxAge) {
    const key = `${what}/${arg}`,
      c = this._d[key];
    if (!this._m || !this._m.action('get')) return undefined;
    if (c && (c.busy || Date.now() - c.at < (c.err ? Math.min(maxAge, GET_RETRY) : maxAge)))
      return c.j;
    this._d[key] = { j: c && c.j, at: c ? c.at : 0, busy: 1 };
    irryGet(this._h, this._m, what, arg)
      .then((j) => {
        if (what === 'hist' && j && j.k != null) setSkips(j.k);
        this._d[key] = { j, at: Date.now() };
      })
      .catch(() => {
        this._d[key] = { j: c && c.j, at: Date.now(), err: 1 };
      })
      .finally(() => {
        this._ver++;
        this._sig = '';
        if (this._h) this.hass = this._h;
      });
    return this._d[key].j;
  }
  dark() {
    return !!(this._h && this._h.themes && this._h.themes.darkMode);
  }
}
// Value in the device unit from a base unit (t °C, p hPa, s m/s, r mm), as uf() of the device UI.
const BASE = { t: '°C', p: 'hPa', s: 'm/s', r: 'mm' };
function uf(c, k, v) {
  if (v == null || isNaN(v)) return '-';
  const x = devValue(v, BASE[k], c.m.imp);
  return `${nf(x[0], x[2], c.l)} ${x[1]}`;
}

const DAYCSS = `
  :host{--c1:#0b8f84;--c2:#e08a2e;--c3:#7b6fd6} .dark{--c1:#2ec4b3;--c2:#f0a54a;--c3:#9d93f0}
  .gnav{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-weight:500}
  .gnav .fl{flex:1;min-width:8em} .gdp{position:relative;cursor:pointer;color:var(--primary-text-color)}
  .gdp span{text-decoration:underline dotted;text-underline-offset:3px} .gdp span::first-letter{text-transform:uppercase}
  .gdp input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;padding:0}
  button.ib{width:34px;height:34px;padding:0;border-radius:50%;background:rgba(127,127,127,.18);color:var(--primary-text-color)}
  .wk{display:flex;gap:4px;margin:10px 0} .wk button{flex:1;padding:4px 0;background:rgba(127,127,127,.12);color:var(--primary-text-color);
    display:flex;flex-direction:column;align-items:center;line-height:1.2} .wk button small{font-size:11px;opacity:.75}
  .wk button.on{background:var(--primary-color);color:var(--text-primary-color,#fff)} .wk button.td{font-weight:700}
  .tlax{position:relative;height:14px;margin:12px 0 6px 100px;font-size:11.5px;color:var(--secondary-text-color)}
  .tlax span{position:absolute;transform:translateX(-50%)} .tlax span:first-child{transform:none} .tlax span.e{transform:translateX(-100%)}
  .tk{position:absolute;top:0;bottom:0;width:1px;background:var(--divider-color)}
  .ovw{position:absolute;top:0;bottom:0;background:rgba(255,152,0,.28);border-left:1px solid var(--warning-color,#ff9800);border-right:1px solid var(--warning-color,#ff9800)}
  .ovw.er{background:rgba(219,68,55,.25);border-color:var(--error-color)}
  .ovw.po{background:rgba(255,152,0,.1);border-style:dashed;border-color:rgba(255,152,0,.7)}
  .ovs summary{cursor:pointer} .ovs ul{margin:6px 0 0;padding-left:18px}
  .zt{display:flex;justify-content:flex-end;margin-top:6px} .zt button{background:none;color:var(--primary-color);padding:2px 6px;font-size:12.5px}
  .tlr{display:flex;align-items:center;gap:8px;margin:7px 0}
  .tlr .n{width:92px;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:none;color:var(--secondary-text-color)}
  .tlt{flex:1;position:relative;height:26px;border-radius:8px;overflow:hidden;background:rgba(127,127,127,.12)}
  .bar{position:absolute;top:4px;bottom:4px;border-radius:5px;min-width:3px;box-sizing:border-box}
  .bar.pl{border:2px solid;background:none} .bar.pl.pa{opacity:.45}
  .nowl{position:absolute;top:0;bottom:0;width:2px;background:var(--error-color);border-radius:2px}
  .lg{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:12px;font-size:12px;color:var(--secondary-text-color)}
  .lg span{display:flex;gap:6px;align-items:center} .lg i{width:12px;height:10px;border-radius:3px;display:inline-block;box-sizing:border-box}
  .ct{font-weight:500;margin:16px 0 6px;color:var(--primary-text-color)}
  .dli{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 0;border-top:1px solid var(--divider-color);font-size:14px}
  .dli:first-of-type{border-top:0} .dli .sd{width:10px;height:10px;border-radius:3px;flex:none}
  .dli .tm2{font-weight:600;width:96px;flex:none} .dli .nm{flex:1;min-width:6em}
  .dli.past{color:var(--secondary-text-color)} .dli.past .tm2{font-weight:500}
  .dli.now .tm2,.dli.now .nm{color:var(--primary-color)}
  .badge{display:inline-flex;align-items:center;padding:3px 9px;border-radius:99px;font-size:12px;font-weight:600;
    background:rgba(127,127,127,.15);color:var(--secondary-text-color);white-space:nowrap}
  .badge.wa{background:rgba(255,152,0,.15);color:var(--warning-color,#ff9800)} .badge.er{background:rgba(219,68,55,.15);color:var(--error-color)}
  .badge.ac{background:rgba(3,169,244,.15);color:var(--primary-color)}`;
const hatch = (c) => `background:repeating-linear-gradient(135deg,${c} 0 2px,transparent 2px 5px)`;
const dcol = (c) => (c ? `var(--c${c})` : 'var(--secondary-text-color)');

// Day: the device Day tab. Plan from the slot entities, history from get hist (today and yesterday every minute).
// Timeline range in minutes: first start - 1 h to last end + 1 h on whole hours (at least 4 h), or the whole day.
function dayRange(bars, full) {
  let lo = 0,
    hi = MIN_PER_DAY;
  if (!full && bars.length) {
    lo = Math.max(0, Math.floor((Math.min(...bars.map((b) => b.a)) - MIN_PER_H) / MIN_PER_H) * MIN_PER_H);
    hi = Math.min(MIN_PER_DAY, Math.ceil((Math.max(...bars.map((b) => b.b)) + MIN_PER_H) / MIN_PER_H) * MIN_PER_H);
    if (hi - lo < 240) {
      const c = Math.round((lo + hi) / 120) * 60;
      lo = Math.max(0, Math.min(c - 120, 1200));
      hi = lo + 240;
    }
  }
  return [lo, hi];
}
class IrryDayCard extends IrryGetCard {
  setConfig(c) {
    super.setConfig(c);
    this._g = 0;
    this._ho = null;
  }
  hist(dn, td) {
    const j = this.got('hist', dn, dn < td.dn - 1 ? Infinity : 60e3);
    if (j && j.o != null) this._ho = j.o;
    return j && Array.isArray(j.r) ? j : null;
  }
  signature() {
    const m = this._m;
    if (!m) return 'none';
    const td = devToday(this._m);
    return JSON.stringify([
      this._l,
      this._g,
      this._full,
      td,
      this._ver,
      this.dark(),
      m.zones.map(m.label),
      devSlots(m),
      !!m.action('get'),
      m.zones.map((n) => zoneFactor(m, n)),
    ]);
  }
  paint() {
    const m = this._m,
      t = this._t,
      l = this._l,
      r = this.shadowRoot;
    if (!m) return this.noDev();
    const g = this._g,
      td = devToday(this._m),
      Z = devSlots(m),
      svc = !!m.action('get');
    const jr = g <= 0 ? this.hist(td.dn + g, td) : null,
      jy = g <= 0 ? this.hist(td.dn + g - 1, td) : null;
    const D = dayModel(
        Z,
        g,
        td,
        jr && jr.r,
        jy && jy.r,
        m.zones.map((n) => zoneFactor(m, n)),
      ),
      dn = D.dn,
      nm = D.nm,
      HO = this._ho,
      zn = m.zones.map(m.label);
    // Zones open at once at most: get prog mo (it7::MAX_OPEN); unknown (no reply yet, error) marks no window as over it.
    const pj = this.got('prog', 0, Infinity),
      mo = pj && Number.isInteger(pj.mo) ? pj.mo : null,
      over = (n) => mo != null && n > mo;
    const all = D.rows.flatMap((x) => x.bars).filter((b) => b.b > b.a),
      [lo, hi] = dayRange(all, this._full);
    const zoomed = lo > 0 || hi < MIN_PER_DAY,
      sp = hi - lo,
      P = (x) => ((Math.min(hi, Math.max(lo, x)) - lo) / sp) * 100;
    const stp = [60, 120, 180, 240, 360].find((v) => sp / v <= 8) || 360;
    const ticks = [];
    for (let x = Math.ceil(lo / stp) * stp; x <= hi; x += stp) ticks.push(x);
    // Solid = done (history), outline = planned (faded once past), hatched = tail from the day before.
    const one = (b) => {
      const a = Math.max(b.a, lo),
        e = Math.min(b.b, hi);
      if (e <= a) return '';
      const c = dcol(b.c),
        pos = `left:${P(a)}%;width:${Math.max(P(e) - P(a), 0.6)}%;`;
      if (b.tl) return `<i class="bar" style="${pos}${hatch(c)}"></i>`;
      if (b.h) return `<i class="bar" style="${pos}background:${c}"></i>`;
      return `<i class="bar pl${b.past ? ' pa' : ''}" style="${pos}border-color:${c}"></i>`;
    };
    const ovw = (zi) =>
      D.ov
        .filter((w) => w.zs.includes(zi) && w.b > lo && w.a < hi)
        .map(
          (w) =>
            `<i class="ovw${D.pos ? ' po' : over(w.zs.length) ? ' er' : ''}" style="left:${P(w.a)}%;width:${P(w.b) - P(w.a)}%"></i>`,
        )
        .join('');
    const tks = ticks
      .map((x) => (x > lo && x < hi ? `<i class="tk" style="left:${P(x)}%"></i>` : ''))
      .join('');
    const tl = D.rows
      .map(
        (x) =>
          `<div class="tlr"><span class="n">${esc(zn[x.zi])}</span><div class="tlt">${tks}${ovw(x.zi)}${x.bars.map(one).join('')}` +
          `${nm < lo || nm >= hi ? '' : `<i class="nowl" style="left:${P(nm)}%"></i>`}</div></div>`,
      )
      .join('');
    const ax = ticks
      .map(
        (x) =>
          `<span${x >= hi ? ' class="e"' : ''} style="left:${P(x)}%">${zoomed ? (x === MIN_PER_DAY ? '24:00' : hm(x)) : x / 60}</span>`,
      )
      .join('');
    const hsrc = (x) => (x[3] >= 1 && x[3] <= 3 ? `S${x[3]}` : x[3] === 4 ? t('h_web') : 'HA');
    // Consecutive rows of the same zone and outcome make one row (×n).
    const pst = (x) => (nm >= x.b ? 'p' : nm >= x.a ? 'n' : 'f');
    const gk = (x) =>
      `${x.zi}|${x.tl ? 1 : 0}|${x.h ? `h${x.h[4]}|${x.h[3]}|${x.h[5]}` : `p${x.k}|${pst(x)}`}`;
    const grp = [];
    D.list.forEach((x) => {
      const z = grp[grp.length - 1];
      if (z && gk(z[0]) === gk(x) && !(x.h && !x.h[4])) z.push(x);
      else grp.push([x]);
    });
    const li = (G) => {
      const x = G[0],
        y = G[G.length - 1],
        h = x.h,
        n = G.length > 1 ? `<span class="badge">×${G.length}</span>` : '';
      if (!h) {
        const past = nm >= y.b,
          now = G.some((q) => nm >= q.a && nm < q.b);
        return (
          `<div class="dli${past ? ' past' : ''}${now ? ' now' : ''}"><i class="sd" style="border:2px solid ${dcol(x.k + 1)};box-sizing:border-box"></i>` +
          `<span class="tm2">${hm(x.a)}–${hm(y.b)}</span><span class="nm">${esc(zn[x.zi])}</span>` +
          `${now ? `<span class="badge ac">${esc(t('in_prog'))}</span>` : ''}${n}<span class="badge">S${x.k + 1}</span></div>`
        );
      }
      const sk = hsk(h[4]),
        now = !h[4],
        c = dcol(h[3] >= 1 && h[3] <= 3 ? h[3] : 0);
      const o =
        h[4] > 1
          ? `<span class="badge${sk || h[4] === 3 || h[4] === 5 || h[4] === 11 ? ' wa' : h[4] === 7 ? ' er' : ''}">${esc(t(HOUT[h[4]] || `h_o${h[4]}`))}</span>`
          : '';
      return (
        `<div class="dli${now ? ' now' : ' past'}"><i class="sd" style="${sk ? `border:1.5px solid ${c};box-sizing:border-box` : `background:${c}`}"></i>` +
        `<span class="tm2">${hm(x.a)}${sk ? (G.length > 1 ? '–' + hm(y.a) : '') : '–' + hm(Math.round(y.b))}</span><span class="nm">${esc(zn[x.zi])}</span>` +
        `${now ? `<span class="badge ac">${esc(t('in_prog'))}</span>` : o}${n}${h[5] & 1 ? `<span class="badge">${esc(t('h_res'))}</span>` : ''}` +
        `${h[5] & 2 ? `<span class="badge">${esc(t('h_met'))}</span>` : ''}<span class="badge">${esc(hsrc(h))}</span></div>`
      );
    };
    const nb = (v, txt, k) =>
      `<button class="ib" data-gw="${v}"${v < 0 && !(g > 0 || (HO >= 0 && HO != null && dn > HO)) ? ' disabled' : ''}` +
      ` title="${esc(t(k))}" aria-label="${esc(t(k))}">${txt}</button>`;
    const gw = g - (((g % 7) + 7) % 7),
      nar = dayNames(l, 'narrow');
    const wk = [0, 1, 2, 3, 4, 5, 6]
      .map((o) => {
        const d = td.dn + gw + o;
        return `<button data-g="${gw + o}" class="${gw + o === g ? 'on' : ''}${gw + o ? '' : ' td'}">${esc(nar[(d + 3) % 7])}<small>${domOf(d)}</small></button>`;
      })
      .join('');
    const date = new Intl.DateTimeFormat(l, {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }).format(dn * 864e5);
    // Overlaps: one summary line, the windows in a fold and marked on the timeline.
    // Today: the windows with the programmed durations (as the firmware warning) and those of the bars as drawn;
    // later days: possible windows only (factor not known yet); past days: the real ones.
    const mx = D.ov.reduce((a, w) => Math.max(a, w.zs.length), 0);
    const sum = D.pos
      ? t('x_ovl_pos', { count: D.ov.length })
      : D.ovp
        ? `${t('x_ovl_pos', { count: D.ovp.length })}, ${t('x_ovl_today', { count: D.ov.length })}`
        : t('x_ovl_sum', { count: D.ov.length, max: mx });
    const at = D.pos || !D.ov.length ? 'info' : over(mx) ? 'error' : 'warning';
    const wl = D.ov.length
      ? `<details class="ovs"><summary>${esc(sum)}</summary><ul>${D.ov
          .map(
            (w) =>
              `<li>${esc(
                t('ovl_ban', {
                  count: w.zs.length,
                  from: hm(w.a),
                  to: hm(w.b),
                  zones: w.zs.map((z) => zn[z]).join(', '),
                }),
              )}</li>`,
          )
          .join('')}</ul></details>`
      : esc(sum);
    const ov =
      D.ov.length || (D.ovp && D.ovp.length) ? `<ha-alert alert-type="${at}">${wl}</ha-alert>` : '';
    // Legend: only what the timeline shows.
    const cs = new Set(all.map((b) => b.c)),
      sw = 'var(--secondary-text-color)';
    const lg =
      [1, 2, 3]
        .filter((k) => cs.has(k))
        .map((k) => `<span><i style="background:var(--c${k})"></i>S${k}</span>`)
        .join('') +
      (cs.has(0) ? `<span><i style="background:${sw}"></i>${esc(t('h_man'))}</span>` : '') +
      (all.some((b) => b.h && !b.tl)
        ? `<span><i style="background:${sw}"></i>${esc(t('h_real'))}</span>`
        : '') +
      (all.some((b) => !b.h && !b.tl)
        ? `<span><i style="border:2px solid ${sw}"></i>${esc(t('x_planned'))}</span>`
        : '') +
      (all.some((b) => b.tl)
        ? `<span><i style="${hatch(sw)}"></i>${esc(t('x_tail'))}</span>`
        : '') +
      (D.ov.length
        ? D.pos
          ? `<span><i style="background:rgba(255,152,0,.15);border:1px dashed var(--warning-color,#ff9800)"></i>${esc(t('x_ovl_poss'))}</span>`
          : `<span><i style="background:rgba(255,152,0,.4)"></i>${esc(t('ovl'))}</span>`
        : '');
    const zt =
      all.length && (zoomed || this._full)
        ? `<div class="zt"><button data-zoom>${esc(this._full ? t('x_zoom') : t('x_full_day'))}</button></div>`
        : '';
    const notes = `${!svc ? `<div class="note">${esc(t('x_no_svc'))}</div>` : ''}${D.real && jr.x ? `<div class="note">${esc(t('h_part'))}</div>` : ''}`;
    r.innerHTML = `<style>${CSS}${DAYCSS}</style><ha-card><div class="wrap${this.dark() ? ' dark' : ''}" style="padding-top:16px">
      <div class="gnav">${nb(-7, '«', K('prev_week'))}${nb(-1, '‹', K('prev_day'))}
        <label class="fl gdp"><span>${esc(date)}</span><input type="date" data-date value="${isoOf(dn)}"${HO >= 0 && HO != null ? ` min="${isoOf(Math.min(HO, td.dn))}"` : ''} aria-label="${esc(t('pick_date'))}"></label>
        ${g ? `<button data-gw="${-g}">${esc(t('today').replace(/^./, (x) => x.toUpperCase()))}</button>` : ''}${nb(1, '›', K('next_day'))}${nb(7, '»', K('next_week'))}</div>
      <div class="wk">${wk}</div>${ov}
      <div class="tlax">${ax}</div>${tl}${zt}<div class="lg">${lg}</div>
      <div class="ct">${esc(t('day_list'))}</div>${notes}
      ${grp.length ? grp.map(li).join('') : `<div class="note">${esc(t(D.none ? K('h_none') : K('no_irr')))}</div>`}</div></ha-card>`;
    const go = (v) => {
      this._g = v;
      this._sig = '';
      this.hass = this._h;
    };
    r.querySelectorAll('[data-gw]').forEach((el) =>
      el.addEventListener('click', () => go(g + +el.dataset.gw)),
    );
    r.querySelectorAll('[data-g]').forEach((el) =>
      el.addEventListener('click', () => go(+el.dataset.g)),
    );
    const z = r.querySelector('[data-zoom]');
    if (z)
      z.addEventListener('click', () => {
        this._full = !this._full;
        this._sig = '';
        this.hass = this._h;
      });
    r.querySelector('[data-date]').addEventListener('change', (e) => {
      if (e.target.value) {
        e.target.blur();
        go(dnOf(e.target.value) - td.dn);
      }
    });
  }
}

// Last events of the device: the Last Event changes of the last 48 h from the HA history, in the user language.
// Events of the last 48 h as rows. The zone events of the firmware ("Run Z6: 10 min", "Run Z6 end":
// codes, zone by number) make one row per irrigation; the history rows of the day (get hist) add the slot
// and the outcome, and the irrigations with no event (skipped by rain or wind). Consecutive slot writes make one row.
// ev = [{ s, at }] oldest first, H = { dn: history rows }; returns [{ k, dn, tm, txt }] newest first.
function evModel(m, t, l, h, ev, H = {}, td = devToday(m)) {
  const zl = (n) => {
    const v = m.st(`zone_${n}_label`);
    return v && !BAD.includes(v) ? v : t('x_zone_n', { n });
  };
  const key = (at) => {
    const d = devToday(m, at);
    return d.dn * MIN_PER_DAY + d.m;
  };
  const out = [],
    open = {};
  let set = null,
    g;
  ev.forEach((x) => {
    const k = key(x.at);
    if ((g = x.s.match(EV_RUN))) {
      set = null;
      open[+g[1]] = { z: +g[1], a: k };
      return;
    }
    if ((g = x.s.match(EV_END))) {
      const z = +g[1],
        o = open[z];
      delete open[z];
      set = null;
      out.push({ z, a: o ? o.a : null, b: k });
      return;
    }
    if ((g = x.s.match(/^Set slot Z(\d) S(\d)$/))) {
      if (set && k - set.b <= 5) {
        set.zs.add(+g[1]);
        set.ss.add(+g[2]);
        set.b = k;
      } else out.push((set = { zs: new Set([+g[1]]), ss: new Set([+g[2]]), a: k, b: k }));
      return;
    }
    set = null;
    out.push({
      a: k,
      txt: eventText(m, t, l, x.s).replace(/\b(?:Zone|Zona) (\d)\b/g, (q, n) => zl(+n)),
    });
  });
  Object.values(open).forEach((o) => out.push({ z: o.z, a: o.a, b: null })); // still open
  // History rows: [start min, secs, zone, src, outcome, flags] of day dn.
  const used = new Set(),
    hrow = [];
  Object.entries(H).forEach(([dn, rs]) =>
    (rs || []).forEach((x, i) => hrow.push({ id: `${dn}/${i}`, k: +dn * MIN_PER_DAY + x[0], x })),
  );
  const near = (u, v) => u != null && Math.abs(u - v) <= 2;
  out.forEach((e) => {
    if (e.z == null) return;
    const r = hrow.find(
      (q) =>
        !used.has(q.id) &&
        q.x[2] === e.z &&
        !hsk(q.x[4]) &&
        (near(e.a, q.k) || (e.a == null && near(e.b, q.k + Math.round(q.x[1] / S_PER_MIN)))),
    );
    if (r) {
      used.add(r.id);
      e.h = r.x;
      if (e.a == null) e.a = r.k;
    }
  });
  const now = td.dn * MIN_PER_DAY + td.m;
  hrow.forEach((q) => {
    if (!used.has(q.id) && q.k >= now - 2880 && q.k <= now)
      out.push({ z: q.x[2], a: q.k, b: q.x[4] ? q.k + Math.round(q.x[1] / S_PER_MIN) : null, h: q.x });
  });
  const src = (x) => (x[3] >= 1 && x[3] <= 3 ? `S${x[3]}` : x[3] === 4 ? t('h_web') : 'HA');
  const res = out.map((e) => {
    const k = e.a != null ? e.a : e.b,
      dn = Math.floor(k / MIN_PER_DAY);
    if (e.zs) {
      const ss = [...e.ss].sort().join(', ');
      return {
        k,
        dn,
        tm: e.b > e.a ? `${hm(e.a)}–${hm(e.b)}` : hm(e.a),
        txt: t(e.ss.size > 1 ? K('x_ev_setn') : K('x_ev_set1'), { slots: ss, count: e.zs.size }),
      };
    }
    if (e.z == null) return { k, dn, tm: hm(e.a), txt: e.txt };
    const x = e.h,
      o = x && x[4] > 1 ? t(HOUT[x[4]] || `h_o${x[4]}`) : '';
    if (x && hsk(x[4])) return { k, dn, tm: hm(e.a), txt: [zl(e.z), src(x), o].join(' · ') };
    const mins = x && x[4] ? Math.round(x[1] / S_PER_MIN) : e.a != null && e.b != null ? e.b - e.a : null;
    const tm = `${e.a != null ? hm(e.a) : '…'}–${e.b != null ? hm(e.b) : ''}`;
    return {
      k,
      dn,
      tm,
      txt: [zl(e.z), e.b == null ? t('in_prog') : mins != null && fmin(t, mins), x && src(x), o]
        .filter(Boolean)
        .join(' · '),
    };
  });
  return res.sort((p, q) => q.k - p.k);
}
class IrryEventsCard extends IrryGetCard {
  setConfig(c) {
    super.setConfig(c);
    this._ev = null;
    this._at = 0;
    this._key = null;
    this._all = false;
  }
  signature() {
    const m = this._m,
      s = m && m.so('last_event');
    if (!s) return 'none';
    return JSON.stringify([
      this._l,
      s.state,
      s.last_changed,
      this._at,
      this._ver,
      this._all,
      devToday(this._m).dn,
      m.zones.map((n) => m.st(`zone_${n}_label`)),
    ]);
  }
  load() {
    const s = this._m && this._m.so('last_event'),
      id = this._m && this._m.E('last_event');
    if (!s) return;
    const key = `${s.state}|${s.last_changed || s.last_updated || ''}`;
    if (!this._h.callWS || this._key === key) return;
    this._key = key;
    this._h
      .callWS({
        type: 'history/history_during_period',
        start_time: new Date(Date.now() - 48 * 3600e3).toISOString(),
        entity_ids: [id],
        minimal_response: true,
        no_attributes: true,
      })
      .then((r) => {
        this._ev = ((r && r[id]) || [])
          .map((x) => ({
            s: x.s != null ? x.s : x.state,
            at: x.lu != null ? new Date(x.lu * 1000) : new Date(x.last_updated || x.last_changed),
          }))
          .filter((x) => x.s && !BAD.includes(x.s) && !isNaN(x.at));
      })
      .catch(() => {
        this._ev = [];
      })
      .finally(() => {
        this._at = Date.now();
        this._sig = '';
        if (this._h) this.hass = this._h;
      });
  }
  // History of today and yesterday, fetched again when Last Event changes.
  hists(td) {
    const age = this._hk === this._key ? 600e3 : 0,
      H = {};
    this._hk = this._key;
    [td.dn, td.dn - 1].forEach((dn) => {
      const j = this.got('hist', dn, age);
      if (j && Array.isArray(j.r)) H[dn] = j.r;
    });
    return H;
  }
  paint() {
    const t = this._t,
      m = this._m,
      r = this.shadowRoot;
    if (!m) return this.noDev();
    const s = m.so('last_event');
    let ev = this._ev || [];
    const at = s && new Date(s.last_changed || s.last_updated || Date.now());
    if (!this._ev && s && !BAD.includes(s.state) && !isNaN(at)) ev = [...ev, { s: s.state, at }]; // the history is not there yet
    const td = devToday(this._m),
      L = evModel(m, t, this._l, this._h, ev, this.hists(td), td),
      dy = dayNames(this._l);
    const all = this._all && L.length > 5;
    const rows = (all ? L : L.slice(0, 5))
      .map(
        (x) =>
          `<div class="r"><span class="tm">${x.dn !== td.dn ? `${esc(dy[(x.dn + 3) % 7])} ` : ''}` +
          `${esc(x.tm)}</span><span class="ev">${esc(x.txt)}</span></div>`,
      )
      .join('');
    const more =
      L.length > 5
        ? `<button class="s more">${esc(all ? t('x_ev_less') : `${t('x_ev_all')} (${L.length})`)}</button>`
        : '';
    r.innerHTML =
      `<style>${CSS}
      .tm{flex:none;min-width:7.5em;color:var(--secondary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
      .ev{flex:1;color:var(--primary-text-color)} .more{margin:4px 0 0 -6px} .ev5{min-height:205px}</style>` +
      `<ha-card><div class="rows ev5">${rows || `<div class="note">${esc(t('x_ev_none'))}</div>`}${more}</div></ha-card>`;
    const b = r.querySelector('.more');
    if (b)
      b.onclick = () => {
        this._all = !all;
        this._sig = '';
        this.hass = this._h;
      };
  }
}

// All fields of the last Ecowitt upload (get ecoraw), grouped as the device Weather → Sensors tab.
// [pattern, group, label key, kind, piezo]; the first match wins, a later field with the same label and channel is a duplicate.
const EG = [
  K('es_g_out'),
  K('es_g_wind'),
  K('es_g_rain'),
  K('es_g_ch'),
  K('es_g_soil'),
  K('es_g_air'),
  K('es_g_oth'),
  K('es_g_bat'),
  K('es_g_in'),
  K('es_g_unk'),
];
const EGU = EG.length - 1;
const EK = [
  [
    /^(PASSKEY|stationtype|model|freq|dateutc|runtime|interval|heap|fields|soilad\d+|soil_ec(_hum)?_ad\d+)$/,
  ],
  [/^temp[fc]$/, 0, K('m_t')],
  [/^tempfeels[fc]$/, 0, K('es_tf')],
  [/^dewpoint[fc]$/, 0, K('es_dp')],
  [/^windchill[fc]$/, 0, K('es_wc')],
  [/^bgtc?$/, 0, K('es_bgt')],
  [/^wbgtc?$/, 0, K('es_wbgt')],
  [/^humidity$/, 0, K('m_rh'), '%'],
  [/^baromabs(in|hpa)$/, 0, K('m_pa')],
  [/^baromrel(in|hpa)$/, 0, K('m_pr'), 'psl'],
  [/^solarradiation$/, 0, K('m_rs'), 'W'],
  [/^solarradiation_lux$/, 0, K('es_lux'), 'lx'],
  [/^uv$/, 0, K('es_uv'), 'n'],
  [/^vpd$/, 0, K('es_vpd'), 'vpd'],
  [/^winddir$/, 1, K('w_dir'), 'deg'],
  [/^winddir_avg10m$/, 1, K('es_wd10'), 'deg'],
  [/^windspeed(mph|kmh)$/, 1, K('w_spd')],
  [/^windspd(mph|kmh)_avg10m$/, 1, K('es_ws10')],
  [/^windgust(mph|kmh)$/, 1, K('es_wg')],
  [/^maxdailygust(kmh)?$/, 1, K('es_wgx')],
  [/^rainrate(in|mm)$/, 2, K('es_rr')],
  [/^eventrain(in|mm)$/, 2, K('es_re')],
  [/^hourlyrain(in|mm)$/, 2, K('es_r1')],
  [/^dailyrain(in|mm)$/, 2, K('es_rd')],
  [/^weeklyrain(in|mm)$/, 2, K('es_rw')],
  [/^monthlyrain(in|mm)$/, 2, K('es_rm')],
  [/^yearlyrain(in|mm)$/, 2, K('es_ry')],
  [/^totalrain(in|mm)$/, 2, K('es_rt')],
  [/^last24hrain(in|mm)$/, 2, K('m_r24')],
  [/^rrain_piezo(mm)?$/, 2, K('es_rr'), 0, 1],
  [/^erain_piezo(mm)?$/, 2, K('es_re'), 0, 1],
  [/^hrain_piezo(mm)?$/, 2, K('es_r1'), 0, 1],
  [/^drain_piezo(mm)?$/, 2, K('es_rd'), 0, 1],
  [/^wrain_piezo(mm)?$/, 2, K('es_rw'), 0, 1],
  [/^mrain_piezo(mm)?$/, 2, K('es_rm'), 0, 1],
  [/^yrain_piezo(mm)?$/, 2, K('es_ry'), 0, 1],
  [/^last24hrain_piezo(mm)?$/, 2, K('m_r24'), 0, 1],
  [/^srain_piezo$/, 2, K('es_rnow'), 'rain'],
  [/^tempin[fc]$/, 8, K('m_t')],
  [/^humidityin$/, 8, K('m_rh'), '%'],
  [/^dewpointin[fc]$/, 8, K('es_dp')],
  [/^temp(\d)[fc]$/, 3, K('m_t')],
  [/^humidity(\d)$/, 3, K('m_rh'), '%'],
  [/^dewpoint(\d)[fc]$/, 3, K('es_dp')],
  [/^(?:soilmoisture|soil_ec_hum)(\d+)$/, 4, K('es_sm'), '%'],
  [/^soil_ec(\d+)$/, 4, K('es_sec'), 'n'],
  [/^(?:soil_ec_temp|tf_ch)(\d+)c?$/, 4, K('es_st')],
  [/^leafwetness_ch(\d)$/, 4, K('es_lw'), '%'],
  [/^pm25_ch(\d)$/, 5, K('es_pm25'), 'pm'],
  [/^pm25_avg_24h_ch(\d)$/, 5, K('es_pm25d'), 'pm'],
  [/^pm(1|4|25|10)_co2$/, 5, K('es_pm'), 'pm'],
  [/^pm(1|4|25|10)_24h_co2$/, 5, K('es_pmd'), 'pm'],
  [/^co2$/, 5, K('es_co2'), 'ppm'],
  [/^co2_24h$/, 5, K('es_co2d'), 'ppm'],
  [/^co2in$/, 5, K('es_co2i'), 'ppm'],
  [/^co2in_24h$/, 5, K('es_co2id'), 'ppm'],
  [/^humi_co2$/, 5, K('m_rh'), '%'],
  [/^tf_co2c?$/, 5, K('m_t')],
  [/^lightning$/, 6, K('es_ltd'), 'km'],
  [/^lightning_mi$/, 6, K('es_ltd'), 'mi'],
  [/^lightning_num$/, 6, K('es_ltn'), 'n'],
  [/^lightning_time$/, 6, K('es_ltt'), 'ts'],
  [/^leak_ch(\d)$/, 6, K('es_leak'), 'leak'],
  [/^depth_ch(\d)$/, 6, K('es_depth'), 'dmm'],
  [/^(wh65|wh25|wh26)batt$|^batt(\d)$/, 7, '', 'bin'],
  [/^(wh57|co2_)batt$|^(?:pm25|leak)batt(\d)$/, 7, '', 'lvl'],
  [/^(ws90|ws85)cap_volt$/, 7, K('es_cap'), 'V'],
  [/batt\d*$/, 7, '', 'V'],
];
// Battery label from the field name (soilbatt1 -> soil moisture CH1); wh65batt is the outdoor array (also a WS69).
function ebName(t, k) {
  let g = k.match(/^(soil|soil_ec|tf|leaf|pm25|leak|lds)_?batt(\d+)$/);
  if (g)
    return `${{ soil: t('es_sm'), soil_ec: t('es_sec'), tf: t('es_st'), leaf: t('es_lw'), pm25: 'PM2.5', leak: t('es_leak'), lds: t('es_depth') }[g[1]]} CH${g[2]}`;
  if ((g = k.match(/^batt(\d)$/))) return `${t('m_t')} CH${g[1]}`;
  if ((g = k.match(/^(ws9|ws8)\dcap_volt$/)))
    return `${k.slice(0, 4).toUpperCase()} · ${t('es_cap')}`;
  return k === 'wh65batt'
    ? t('m_batt')
    : k === 'console_batt'
      ? t('es_cons')
      : k.replace(/_?batt$/, '').toUpperCase();
}
// Value from the raw string: the unit follows the field name (…f/…in/…mph = imperial), then the Metric/Imperial choice.
function eVal(c, k, v, kind) {
  const x = +v,
    t = c.t,
    n = (y, d) => nf(y, d, c.l),
    imp = c.m.imp;
  if (v === '' || isNaN(x)) return String(v);
  switch (kind) {
    case '%':
      return `${n(x, 0)} %`;
    case 'W':
      return `${n(x, 0)} W/m²`;
    case 'lx':
      return `${n(x, 0)} lx`;
    case 'n':
      return n(x, x % 1 ? 1 : 0);
    case 'deg':
      return `${t(WD[Math.round(x / 22.5) % 16])} · ${n(x, 0)}°`;
    case 'pm':
      return `${n(x, 1)} µg/m³`;
    case 'ppm':
      return `${n(x, 0)} ppm`;
    case 'V':
      return `${n(x, 2)} V`;
    case 'lvl':
      return `${n(Math.min(5, x) * 20, 0)} %`;
    case 'bin':
      return t(x ? K('m_batt_low') : K('m_batt_ok'));
    case 'rain':
      return t(x ? K('es_yes') : K('es_no'));
    case 'leak':
      return t(x ? K('es_leak_y') : K('es_leak_n'));
    case 'ts':
      return ago(Math.max(0, Math.floor(Date.now() / 1000 - x)));
    case 'vpd':
      return imp ? `${n(x, 3)} inHg` : `${n(x * 3.38639, 2)} kPa`;
    case 'km':
    case 'mi': {
      const km = kind === 'mi' ? x * 1.609344 : x;
      return imp ? `${n(km / 1.609344, 0)} mi` : `${n(km, 0)} km`;
    }
    case 'dmm':
      return uf(c, 'r', x);
    default:
  }
  if (
    /^(temp|tempin|tempfeels|dewpoint|dewpointin|windchill|tf_co2|soil_ec_temp|tf_ch)\d*[fc]?$|^w?bgtc?$/.test(
      k,
    )
  )
    return uf(c, 't', /c$/.test(k) ? x : (x - 32) / 1.8);
  if (/hpa$/.test(k)) return uf(c, 'p', x);
  if (/^barom/.test(k)) return uf(c, 'p', x * 33.8639);
  if (/(mph|^maxdailygust)$/.test(k) || /mph_avg10m$/.test(k)) return uf(c, 's', x / 2.236936);
  if (/kmh/.test(k)) return uf(c, 's', x / 3.6);
  const mm = /mm$/.test(k) ? x : x * 25.4;
  return /^r(ainrate|rain)/.test(k) ? `${uf(c, 'r', mm)}/h` : uf(c, 'r', mm);
}
// Values the gateway does not send: the firmware computes them (get ecoraw d, it7::eco_derive, as aioecowitt /
// meteocalc); here only their labels and units: [d member, label key, kind].
const ED_K = [
  ['dp', K('es_dp'), 't'],
  ['tf', K('es_tf'), 't'],
  ['wc', K('es_wc'), 't'],
  ['lux', K('es_lux'), 'lx'],
];
// Ecowitt fields the Sensors card already shows as entities: [pattern, entity key ($1 = channel)].
const EDUP = [
  [/^temp[fc]$/, 'weather_temperature'],
  [/^humidity$/, 'weather_humidity'],
  [/^baromabs/, 'weather_pressure'],
  [/^baromrel/, 'weather_pressure_sea_level'],
  [/^(dailyrain|drain_piezo)/, 'weather_rain_today'],
  [/^(rainrate|rrain_piezo)/, 'weather_rain_rate'],
  [/^(eventrain|erain_piezo)/, 'weather_rain_event'],
  [/^last24hrain/, 'rain_last_24h'],
  [/^windspeed/, 'weather_wind_speed'],
  [/^windspd.*avg10m$/, 'wind_mean_10_min'],
  [/^windgust/, 'weather_wind_gust'],
  [/^winddir$/, 'weather_wind_direction'],
  [/^winddir_avg10m$/, 'weather_wind_direction', 1], // 1: dropped as well, one wind direction per dashboard
  [/^solarradiation$/, 'weather_solar_radiation'],
  [/^uv$/, 'weather_uv_index'],
  [/^tempin[fc]$/, 'weather_indoor_temperature'],
  [/^humidityin$/, 'weather_indoor_humidity'],
  [/^soilmoisture([1-4])$/, 'weather_soil_moisture_$1'],
  [/^pm25_ch1$/, 'weather_pm2_5'],
  [/^lightning$/, 'weather_lightning_distance'],
  [/^lightning_num$/, 'weather_lightning_count'],
];
// Groups [[label, value], ...] of an ecoraw field map; psl = sea-level pressure text from the device (or null);
// dup(entity key) true = that entity has a value, so the first field it comes from is left out (only the extras stay).
function ecoGroups(c, f, psl, dup, d) {
  const t = c.t,
    g = EG.map(() => []),
    seen = {},
    gone = {};
  for (const k of Object.keys(f)) {
    const r = EK.find((e) => e[0].test(k));
    if (r && r[1] == null) continue;
    if (!r) {
      g[EGU].push([k, String(f[k])]);
      continue;
    }
    const d = dup && EDUP.find((e) => e[0].test(k)),
      dk = d && d[1].replace('$1', (k.match(d[0]) || [])[1] || '');
    if (d && (!gone[dk] || d[2]) && dup(dk)) {
      gone[dk] = 1;
      continue;
    }
    const ch = (k.match(r[0]) || [])[1],
      cc = r[1] === 3 || r[1] === 4 || /^(pm25_|leak_|depth_)/.test(k) ? ch : '';
    const id = `${r[2]}|${r[4] || ''}|${cc || ''}|${r[1] === 5 && !cc ? ch : ''}`;
    if (r[2] && seen[id]) continue;
    seen[id] = 1;
    const lbl =
      r[1] === 7
        ? ebName(t, k)
        : t(r[2]) +
          (r[4] ? ' · piezo' : '') +
          (cc ? ` CH${cc}` : '') +
          (r[1] === 5 && /^pm\d/.test(k) && !cc
            ? ` ${{ 1: 'PM1', 4: 'PM4', 25: 'PM2.5', 10: 'PM10' }[ch]}`
            : '');
    // Relative pressure: the firmware's sea-level value instead of the gateway's own baromrel, while there is one.
    const ps = r[3] === 'psl' && psl;
    g[r[1]].push([ps ? t('m_psl') : lbl, ps ? psl : eVal(c, k, f[k], r[3])]);
  }
  for (const [j, k, u] of ED_K)
    if (d && d[j] != null && !seen[`${k}|||`])
      g[0].push([`${t(k)} · ${t('es_calc')}`, u === 'lx' ? eVal(c, k, d[j], 'lx') : uf(c, 't', d[j])]);
  return g
    .map((x, i) => ({ head: t(EG[i]), note: i === 8 ? t('es_in_h') : '', rows: x }))
    .filter((x) => x.rows.length);
}
class IrryEcoCard extends IrryGetCard {
  signature() {
    const m = this._m;
    if (!m) return 'none';
    const p = m.so('weather_pressure_sea_level');
    return JSON.stringify([
      this._l,
      m.imp,
      this._ver,
      p && [p.state, p.attributes.unit_of_measurement],
      Math.floor(Date.now() / 60000),
    ]);
  }
  paint() {
    const m = this._m,
      t = this._t,
      c = this.ctx(),
      r = this.shadowRoot;
    if (!m) return this.noDev();
    let b;
    if (!m.action('get')) b = `<div class="note">${esc(t('x_no_svc'))}</div>`;
    else {
      const j = this.got('ecoraw', 0, 60e3);
      if (j === undefined) b = `<div class="note">${esc(t('loading'))}</div>`;
      else if (!j || !j.f) b = `<div class="note">${esc(t('m_eco_none'))}</div>`;
      else {
        const ps = m.so('weather_pressure_sea_level'),
          psl = ps && !BAD.includes(ps.state) ? fmtState('', ps, c) : null;
        const kv = (k, v) =>
          `<div class="r"><span class="n">${esc(k)}</span><span class="v">${esc(v)}</span></div>`;
        const dup = (k) => {
          const s = m.so(k);
          return !!s && !BAD.includes(s.state);
        };
        const at =
          j.age != null
            ? `${fmtTime(new Date(Date.now() - j.age * 1000).toISOString(), c)} (${ago(j.age, t)})`
            : '';
        const gs = ecoGroups(c, j.f, psl, dup, j.d);
        b =
          (gs.length ? '' : `<div class="note">${esc(t('x_eco_none'))}</div>`) +
          gs
            .map(
              (x) =>
                `<div class="h">${esc(x.head)}</div>${x.note ? `<div class="note">${esc(x.note)}</div>` : ''}` +
                x.rows.map(([k, v]) => kv(k, v)).join(''),
            )
            .join('') +
          (at ? `<div class="h"></div>${kv(t('m_eco_rx'), at)}` : '');
      }
    }
    r.innerHTML = `<style>${CSS}</style><ha-card><div class="rows">${b}</div></ha-card>`;
  }
}

// Zone lines of the coefficients: one line for the value most zones share, then only the zones that differ;
// zones with no slot enabled are left out (all zones when none is enabled). [[name, value], ...]
function coefLines(m, t, l) {
  const pc = (k) => {
    const v = parseFloat(m.st(k));
    return isNaN(v) ? '-' : `${nf(v, 0, l)} %`;
  };
  const zt = (n) =>
    m.st(`zone_${n}_plant_type`) === 'Not adapted'
      ? t('m_pt_none')
      : pc(`zone_${n}_irrigation_factor`) +
        (m.st(`zone_${n}_sheltered_from_rain`) === 'on' ? ` · ${t('m_sh')}` : '') +
        (m.st(`zone_${n}_sheltered_from_wind`) === 'on' ? ` · ${t('m_wx')}` : '');
  const on = m.zones.filter((n) => [1, 2, 3].some((k) => slotFrom(m, n, k).enabled)),
    zs = on.length ? on : m.zones;
  const cnt = {};
  zs.forEach((n) => {
    cnt[zt(n)] = (cnt[zt(n)] || 0) + 1;
  });
  const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  if (zs.length > 1 && cnt[top] > 1)
    return [
      [t('x_all_zones'), top],
      ...zs.filter((n) => zt(n) !== top).map((n) => [m.label(n), zt(n)]),
    ];
  return zs.map((n) => [m.label(n), zt(n)]);
}
// Coefficients: today's factors (entities, as the device Weather → Coefficients) and the rain of the last days (get mhist 1).
class IrryCoefCard extends IrryGetCard {
  signature() {
    const m = this._m;
    if (!m) return 'none';
    const ks = [
      'irrigation_method',
      'weather_data',
      'weather_days_used',
      'weather_fallback',
      'irrigation_factor',
      'irrigation_et0_yesterday',
      'units',
      ...m.zones.flatMap((n) => [
        `zone_${n}_irrigation_factor`,
        `zone_${n}_plant_type`,
        `zone_${n}_sheltered_from_rain`,
        `zone_${n}_sheltered_from_wind`,
      ]),
    ];
    return JSON.stringify([
      this._l,
      m.imp,
      this._ver,
      m.zones.map(m.label),
      m.zones.map((n) => [1, 2, 3].map((k) => slotFrom(m, n, k).enabled)),
      ks.map((k) => {
        const s = m.so(k);
        return s && [s.state, s.attributes.unit_of_measurement];
      }),
    ]);
  }
  paint() {
    const m = this._m,
      t = this._t,
      c = this.ctx(),
      r = this.shadowRoot,
      l = this._l;
    if (!m) return this.noDev();
    const kv = (k, v) =>
      `<div class="r"><span class="n">${esc(k)}</span><span class="v">${esc(v)}</span></div>`;
    const pc = (k) => {
      const v = parseFloat(m.st(k));
      return isNaN(v) ? '-' : `${nf(v, 0, l)} %`;
    };
    const meth = m.st('irrigation_method');
    let b;
    if (!meth || meth === METH_NONE || BAD.includes(meth))
      b = `<div class="note">${esc(t('wx_c_off'))}</div>`;
    else {
      b = `<div class="h">${esc(t('m_res'))}</div>${kv(t('m_f'), pc('irrigation_factor'))}`;
      b += coefLines(m, t, l)
        .map(([k, v]) => kv(k, v))
        .join('');
      const wd = m.so('weather_data'),
        e0 = m.so('irrigation_et0_yesterday');
      if (wd)
        b += kv(t('m_data'), wd.state === 'missing' ? t('m_q_missing') : fmtState('wdata', wd, c));
      if (e0) b += kv(t('m_et0y'), fmtState('', e0, c));
      // Closed days of the 7-day rain series (the last one is today, still being sampled); no ET0 per day here.
      const j = m.action('get') ? this.got('mhist', 1, 600e3) : null;
      if (j && Array.isArray(j.rn) && j.rs === 86400 && j.rn.length > 1) {
        const dl = new Intl.DateTimeFormat(l, {
          weekday: 'short',
          day: 'numeric',
          timeZone: 'UTC',
        });
        const u = devValue(0, 'mm', m.imp);
        b +=
          `<div class="h">${esc(t('m_hist'))}</div>` +
          j.rn
            .slice(0, -1)
            .map((x, i) => [i, x])
            .reverse()
            .map(([i, x]) => {
              const v = devValue(x, 'mm', m.imp);
              return kv(
                dl.format((j.r0 + i * j.rs) * 1000),
                t('x_rain_day', { rain: nf(v[0], v[2], l), u: u[1] }),
              );
            })
            .join('');
      }
    }
    r.innerHTML = `<style>${CSS}</style><ha-card><div class="rows">${b}</div></ha-card>`;
  }
}

// Reference ET0 and Calibrate (Settings → Weather). Calibrate is inert while the firmware blocks it (cal:nodata, no
// valid weather day yet): a tap says why; an allowed press is done.
class IrryCalCard extends IrryCard {
  signature() {
    const m = this._m;
    if (!m) return 'none';
    const s = m.so('irrigation_reference_et0');
    return JSON.stringify([
      this._l,
      m.imp,
      s && [s.state, s.attributes.unit_of_measurement],
      this.why(),
      this._msg,
    ]);
  }
  paint() {
    const m = this._m,
      t = this._t,
      r = this.shadowRoot,
      c = this.ctx();
    if (!m) return this.noDev();
    const s = m.so('irrigation_reference_et0');
    if (!s) {
      r.innerHTML = '';
      return;
    }
    const x = devValue(parseFloat(s.state), s.attributes.unit_of_measurement, m.imp);
    const msg = this._msg || {};
    r.innerHTML = `<style>${CSS}</style><ha-card><div class="rows">
      <div class="r"><span class="n">${esc(t('m_etr'))}</span><label><input type="number" step="${m.imp ? 0.01 : 0.1}" data-etr
        value="${x ? +x[0].toFixed(x[2]) : ''}"${s.state === 'unavailable' ? ' disabled' : ''}> ${esc(x ? x[1] : '')}</label>
        ${m.E('irrigation_calibrate') ? `<button data-cal${this.why() ? ' aria-disabled="true"' : ''}>${esc(t('m_cal'))}</button>` : ''}</div>
      <div class="msg ${msg.cls || ''}">${esc(msg.text || '')}</div>
      <div class="note">${esc(t('m_etr_h', { ref: uf(c, 'r', 5) }))}</div></div></ha-card>`;
    const inp = r.querySelector('[data-etr]');
    inp.addEventListener('change', () => this.setEtr(inp));
    const cb = r.querySelector('[data-cal]');
    if (cb) cb.addEventListener('click', () => this.cal());
  }
  say(text, cls) {
    this._msg = { text, cls };
    this._sig = '';
    this.hass = this._h;
  }
  // Why Calibrate is refused now (Blocked Controls cal), or ''.
  why() {
    return ctlWhy(this._t, 'cal', ctlCode(this._m.st('blocked_controls'), 'cal'));
  }
  async setEtr(el) {
    const h = this._h,
      id = this._m.E('irrigation_reference_et0'),
      s = h.states[id],
      u = s.attributes.unit_of_measurement;
    let v = parseFloat(String(el.value).replace(',', '.'));
    el.blur();
    if (isNaN(v)) return this.say('', '');
    const x = devValue(parseFloat(s.state), u, this._m.imp);
    if (x) v = toUnit(v, x[1], u);
    const a = s.attributes,
      step = a.step || 0.1;
    v = Math.min(a.max ?? v, Math.max(a.min ?? v, Math.round(v / step) * step));
    try {
      await h.callService('number', 'set_value', { value: +v.toFixed(3) }, { entity_id: id });
      this.say(this._t('saved'), 'ok');
    } catch (e) {
      this.say(errText(this._m, this._t, this._l, e), 'err');
    }
  }
  async cal() {
    const h = this._h,
      m = this._m,
      t = this._t,
      why = this.why();
    if (why) return this.say(`${t('m_cal')}: ${why}`, 'warn');
    try {
      await h.callService('button', 'press', {}, { entity_id: m.E('irrigation_calibrate') });
    } catch (e) {
      return this.say(errText(m, t, this._l, e), 'err');
    }
    this.say(t('saved'), 'ok');
  }
}

// Release notes of the offered version (get notes: { run, v, url, t }); hidden when no version is offered.
class IrryNotesCard extends IrryGetCard {
  signature() {
    const m = this._m;
    return m ? JSON.stringify([this._l, this._ver, m.st('firmware_update_status')]) : 'none';
  }
  paint() {
    const m = this._m,
      t = this._t,
      r = this.shadowRoot;
    if (!m) return this.noDev();
    // Fetched again when the update status changes (a new check, a new version).
    const j = this.got('notes', 0, this._st === m.st('firmware_update_status') ? 3600e3 : 0);
    this._st = m.st('firmware_update_status');
    const ok = j && j.v && /^https:\/\//.test(j.url || '');
    this.style.display = ok ? '' : 'none';
    r.innerHTML = ok
      ? `<style>${CSS}</style><ha-card><div class="rows"><div class="r"><span class="n">${esc(t('fwn_av', { ver: j.v }))}</span>` +
        `<a class="v" href="${esc(j.url)}" target="_blank" rel="noopener">${esc(t('fwn_notes'))}</a></div></div></ha-card>`
      : '';
  }
}

// In-card tabs (no HACS dependency): tabs = [{ name, sections: [[card, ...], ...] }], the chosen tab remembered per
// browser. Each section is a column of the grid; tiles go two per row, the other cards take the column width.
// The child cards are HA cards made by loadCardHelpers(), created when their tab is first shown.
const TABCSS = `
  :host{display:block} .bar{display:flex;gap:4px;padding:4px;margin:0 0 12px;border-radius:12px;background:rgba(127,127,127,.14);
    overflow-x:auto;scrollbar-width:none}
  .bar button{flex:1 0 auto;font:inherit;font-weight:500;font-size:14px;border:0;border-radius:9px;padding:8px 14px;cursor:pointer;
    background:none;color:var(--secondary-text-color);white-space:nowrap}
  .bar button[aria-selected=true]{background:var(--card-background-color,#fff);color:var(--primary-text-color);
    box-shadow:0 1px 3px rgba(0,0,0,.2)}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:16px;align-items:start}
  .sec{display:grid;grid-template-columns:1fr 1fr;gap:8px;min-width:0} .sec>*{grid-column:span 2;min-width:0} .sec>.t{grid-column:span 1}
  /* lead: first section alone in column 1, the others in row order on 3 columns; narrower: lead on top, 2 or 1 columns */
  .grid.lead{grid-template-columns:minmax(0,1fr)} .wrap{container-type:inline-size}
  @container (min-width:640px){.grid.lead{grid-template-columns:repeat(2,minmax(0,1fr))} .grid.lead>.sec:first-child{grid-column:1/-1}}
  @container (min-width:1100px){.grid.lead{grid-template-columns:repeat(4,minmax(0,1fr))}
    .grid.lead>.sec:first-child{grid-column:1;grid-row:1/span var(--rows,1)}}`;
class IrryTabsCard extends HTMLElement {
  // hui-card calls setConfig again on the same element when the config changes and the type does not: the old
  // tabs are dropped and the remembered one is shown from the new config.
  setConfig(c) {
    this._c = c || {};
    this._el = {};
    this._tab = null;
    this._r = (this._r || 0) + 1;
    if (this.shadowRoot) this.show(this.saved());
  }
  getCardSize() {
    return 12;
  }
  getGridOptions() {
    return { columns: 'full' };
  }
  key() {
    return `irry.tab.${this._c.view || ''}`;
  }
  // Remembered tab by id (positions change between versions), else the configured default, else the first.
  saved() {
    const tb = this.tabs(),
      at = (id) => tb.findIndex((x) => x.id === id);
    let v = null;
    try {
      v = localStorage.getItem(this.key());
    } catch (e) {
      /* private mode */
    }
    const i = v != null ? at(v) : -1;
    return i >= 0 ? i : Math.max(0, at(this._c.default));
  }
  set hass(h) {
    this._h = h;
    Object.values(this._el).forEach((x) =>
      x.forEach((s) =>
        s.forEach((e) => {
          e.hass = h;
        }),
      ),
    );
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
      this.show(this.saved());
    }
  }
  tabs() {
    return (this._c && this._c.tabs) || [];
  }
  async show(i) {
    const tb = this.tabs(),
      t = tb[i] ? i : 0,
      r = this.shadowRoot;
    this._tab = t;
    try {
      localStorage.setItem(this.key(), String(tb[t] ? (tb[t].id ?? t) : t));
    } catch (e) {
      /* private mode */
    }
    r.innerHTML = `<style>${TABCSS}</style>${
      tb.length > 1
        ? `<div class="bar" role="tablist">${tb
            .map(
              (x, k) => `<button role="tab" data-i="${k}"
      aria-selected="${k === t}">${esc(x.name)}</button>`,
            )
            .join('')}</div>`
        : ''
    }<div class="wrap"><div class="grid${
      this._c.layout === 'lead' ? ' lead' : ''
    }" style="--rows:${Math.max(1, Math.ceil(((tb[t] ? tb[t].sections.length : 1) - 1) / 3))}"></div></div>`;
    r.querySelectorAll('.bar button').forEach((b) => {
      b.onclick = () => {
        if (+b.dataset.i !== this._tab) this.show(+b.dataset.i);
      };
    });
    if (!tb[t]) return;
    const run = ++this._r;
    if (!this._el[t]) {
      const hp =
        typeof window.loadCardHelpers === 'function' ? await window.loadCardHelpers() : null;
      if (!hp || run !== this._r) return;
      this._el[t] = tb[t].sections.map((cs) => cs.map((cfg) => this.make(hp, cfg)));
    }
    const g = r.querySelector('.grid');
    this._el[t].forEach((cs) => {
      const sec = document.createElement('div');
      sec.className = 'sec';
      cs.forEach((e) => sec.appendChild(e));
      g.appendChild(sec);
    });
  }
  make(hp, cfg) {
    const e = hp.createCardElement(cfg);
    if (cfg.type === 'tile') e.classList.add('t');
    if (this._h) e.hass = this._h;
    // HA asks for a new element when a card definition loads late (custom cards): replace it in place.
    e.addEventListener(
      'll-rebuild',
      (ev) => {
        ev.stopPropagation();
        const n = this.make(hp, cfg);
        Object.values(this._el).forEach((x) =>
          x.forEach((s) => {
            const k = s.indexOf(e);
            if (k >= 0) s[k] = n;
          }),
        );
        e.replaceWith(n);
      },
      { once: true },
    );
    return e;
  }
}

const def = (n, c) => customElements.get(n) || customElements.define(n, c);
def('ll-strategy-dashboard-irry-the-seven', IrryDashboardStrategy);
def('ll-strategy-view-irry-status', IrryStatusStrategy);
def('ll-strategy-view-irry-irrigation', IrryIrrigationStrategy);
def('ll-strategy-view-irry-day', IrryDayStrategy);
def('ll-strategy-view-irry-weather', IrryWeatherStrategy);
def('ll-strategy-view-irry-settings', IrrySettingsStrategy);
def('irry-banner-card', IrryBannerCard);
def('irry-rows-card', IrryRowsCard);
def('irry-slot-card', IrrySlotCard);
def('irry-rapid-card', IrryRapidCard);
def('irry-day-card', IrryDayCard);
def('irry-eco-card', IrryEcoCard);
def('irry-coef-card', IrryCoefCard);
def('irry-cal-card', IrryCalCard);
def('irry-notes-card', IrryNotesCard);
def('irry-events-card', IrryEventsCard);
def('irry-tabs-card', IrryTabsCard);
// Offered under Community dashboards in Home Assistant's Add dashboard dialog.
window.customStrategies = window.customStrategies || [];
if (!window.customStrategies.some((s) => s.type === 'irry-the-seven'))
  window.customStrategies.push({
    type: 'irry-the-seven',
    strategyType: 'dashboard',
    name: PRODUCT,
    description: 'Irrigation and weather dashboard for Irry devices, generated from what each device publishes',
    documentationURL: 'https://github.com/Naturalia-Products/irry-home-assistant',
  });
window.customCards = window.customCards || [];
window.customCards.push(
  {
    type: 'irry-rapid-card',
    name: 'Irry Rapid',
    description: 'Same start and duration, zones one after another',
  },
  {
    type: 'irry-slot-card',
    name: 'Irry zone slots',
    description: 'The three slots of one zone (zone: N), saved on change',
  },
  {
    type: 'irry-banner-card',
    name: 'Irry status',
    description: 'Alerts of the Irry device in the user language',
  },
  {
    type: 'irry-rows-card',
    name: 'Irry rows',
    description: 'Irry entities with translated names, states and device units',
  },
  {
    type: 'irry-day-card',
    name: 'Irry day',
    description: 'Planned and past irrigation of one day, as the device Day tab',
  },
  {
    type: 'irry-eco-card',
    name: 'Irry Ecowitt',
    description: 'Every field of the last Ecowitt upload',
  },
  {
    type: 'irry-coef-card',
    name: 'Irry coefficients',
    description: "Today's irrigation factors and the rain of the last days",
  },
  { type: 'irry-cal-card', name: 'Irry calibration', description: 'Reference ET0 and Calibrate' },
  {
    type: 'irry-events-card',
    name: 'Irry events',
    description: 'Last events of the device, in the user language',
  },
  {
    type: 'irry-notes-card',
    name: 'Irry release notes',
    description: 'Link to the notes of the offered firmware',
  },
  {
    type: 'irry-tabs-card',
    name: 'Irry tabs',
    description: 'Sections of an Irry view behind tabs (used by the dashboard)',
  },
);
console.info(`%c IRRY PRODUCTS %c ${IRRY_VERSION} `, 'background:#2e7d32;color:#fff', '');
if (typeof module !== 'undefined') {
  module.exports = {
    irryModel,
    statusView,
    irrigationView,
    weatherView,
    settingsView,
    alerts,
    tr,
    slug,
    errText,
    ovlText,
    eventText,
    fwText,
    fmtState,
    devValue,
    toUnit,
    I18N,
    dayView,
    dayModel,
    devSlots,
    devToday,
    evModel,
    zoneHead,
    runs,
    ovDay,
    ctlList,
    ctlCode,
    ctlWhy,
    getCall,
    irryGet,
    hm,
    dnOf,
    ecoGroups,
    IrryDayCard,
    IrryEcoCard,
    IrryCoefCard,
    IrryCalCard,
    IrryNotesCard,
    IrryEventsCard,
    IrryTabsCard,
    hacsReady,
    shouldRegenerate,
    IrryDashboardStrategy,
    IrryStatusStrategy,
    IrryIrrigationStrategy,
    IrryDayStrategy,
    IrryWeatherStrategy,
    IrrySettingsStrategy,
    hour24,
    unitDec,
    fmtTime,
    dayRange,
    rowShown,
    coefLines,
    zoneFactor,
    adaptMin,
    setSkips,
    IrryRowsCard,
    IrrySlotCard,
    IrryRapidCard,
  };
}
})();
