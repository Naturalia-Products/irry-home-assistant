#pragma once
// Values of the message registry (docs/analysis-msg-catalog.md §2.3). Pure: no ESPHome, no ESP-IDF.
#include <cstddef>
#include <cstdint>

namespace nat {

// Bytes of the arguments of one record, "k=v k=v" with the ending 0 (the same text is the tail of the compact
// line published to Home Assistant, analysis-msg-catalog §3 D-7). Derived from the catalogues: the longest
// argument list in use is "z=8 s=3 f=every_n_from why=slot_overlap" (39 characters) and "ip=255.255.255.255
// role=admin" (29); 48 holds them with the 0. Fixed size: a record never allocates (httpd tasks emit too).
inline constexpr size_t MSG_ARGS_MAX = 48;

// Records kept in RAM. Empirical, chosen within 60-200 because: below 60 one busy day does not fit (8 zones x 3
// slots, an opening and a closing each = 48 records, plus skips and logins: analysis-msg-catalog §2.3 counts
// 60-100 a day at worst); above 200 the ring (MSG_RING x sizeof(MsgRec), 64 B) passes 12 KB of internal RAM for
// a list the page shows 48 h of. 96 = one worst day, 6 KB.
inline constexpr size_t MSG_RING = 96;

// How long a link must stay down before it is said, and up before its return is said (the conditions net.lost,
// ha.lost, net.fallback and, since the time comes from the network, sys.clock_bad: analysis-notify §9.3.2).
// Empirical, chosen within 5-15 min because: under 5 a router restart or a Home Assistant update (2-4 min
// without the link) would be told every time, and so would every boot, where the link and the time take up to
// a minute; over 15 the Status row has shown the fault for a quarter of an hour before the message says it.
// 10 min is also what the Ecowitt gateway is given before it counts as stopped (ecowittval.h ECO_LINK_MS takes
// this value), so the rows of one page never disagree.
inline constexpr uint32_t LINK_LOST_MS = 10 * 60000;

// Characters of a whole number argument (MsgArgs::n) with the ending 0: the longest long is the 64-bit minimum,
// "-9223372036854775808" (20) on the host tests; on the ESP32 a long is 32-bit (11). Derived, not tunable.
inline constexpr size_t MSG_NUM_TXT = 21;

// Code prefix of the access messages, which only the installer account reads (msgs, logdl): who logged in,
// from where, failed tries. Same rule as the access log itself (route sec of the account module, installer only).
inline constexpr char MSG_SEC_PFX[] = "sec.";

// Seconds in a minute, for the "min" argument of a returned condition (notify.h). Unit conversion.
inline constexpr long MSG_S_PER_MIN = 60;
// Name of that argument: how long the condition lasted, minutes. The texts msg_<code>_ok use it as {min}; the
// builder of the pages reads the name from this line to check them (src/ui/build_ui.py).
inline constexpr char MSG_ARG_MIN[] = "min";

}  // namespace nat
