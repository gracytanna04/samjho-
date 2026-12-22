# Gujarati that a fluent speaker should check first

**None of this wording has been reviewed.** Claude wrote it on 22 December 2026 and no fluent speaker has read it. The lines a person hears in a dangerous moment come first.

To review: open [REVIEW_SHEET.csv](REVIEW_SHEET.csv) in a spreadsheet, find the row by its id, correct `gujarati_text` if needed, fill in `reviewer` and `status`, then run `node scripts/import-review-sheet.mjs`. Lines whose id starts with `scan.` or `safety.` also need somebody who knows banking.

Please look at these points in particular:

- Is each instruction impossible to misunderstand (do not tell, do not tap, call the bank)?
- **ખાતરી નથી** as the word for NOT SURE and **સામાન્ય લાગે છે** for SAFE-LOOKING: could anybody hear the second one as “this is safe”?
- “કહી શકતો નથી” and “વાંચી ન શક્યો” are masculine forms, but the voice is a woman's. Should Samjho speak in a neutral or feminine form?
- Would a 70-year-old in a village know the words સ્ક્રીનશૉટ, ઍપ, લિંક, પાસબુક as written here?

## New since Samjho 2.0: verdicts and spoken replies (13)

| Id | English | Gujarati draft |
| --- | --- | --- |
| `conversation.sideKnown` | Good question. This is what I know about {1}. | સારો પ્રશ્ન. {1} વિશે હું આટલું જાણું છું. |
| `conversation.sideUnknown` | Good question, but I don't know the answer. Please ask your bank, using the number on your passbook or card. | સારો પ્રશ્ન, પણ તેનો જવાબ મને ખબર નથી. પાસબુક કે કાર્ડ પરના નંબર પર તમારી બેંકને પૂછો. |
| `conversation.backToLesson` | Now back to our lesson. | હવે આપણા પાઠ પર પાછા આવીએ. |
| `conversation.neverTell` | Don't tell them. No bank, police officer or company should ever ask you to tell them your PIN, OTP, CVV or password. | એ કોઈને ન કહેશો. બેંક, પોલીસ કે કોઈ કંપની તમને PIN, OTP, CVV કે પાસવર્ડ કહેવાનું ક્યારેય ન કહે. |
| `conversation.blockCard` | Call your bank now. Take the number from your passbook or the bank's official app. Say: please block my card. In many bank apps you can also block it yourself. Write down the complaint number they give you. If money has left your account, call 1930 too. | હમણાં જ બેંકને ફોન કરો. નંબર પાસબુક કે બેંકની સત્તાવાર ઍપમાંથી લો. કહો: મારું કાર્ડ બંધ કરો. ઘણી બેંકોની ઍપમાં તમે જાતે પણ કાર્ડ બંધ કરી શકો. બેંક જે ફરિયાદ નંબર આપે તે લખી લો. ખાતામાંથી પૈસા ગયા હોય તો 1930 પર પણ ફોન કરો. |
| `conversation.aboutChecked` | I still have the message you just checked. My result was: {1}. What would you like to know about it? | તમે હમણાં તપાસેલો મેસેજ મારી પાસે છે. મારું પરિણામ હતું: {1}. તેના વિશે શું પૂછવું છે? |
| `conversation.stillChecked` | About the message you checked: | તમે તપાસેલા મેસેજ વિશે: |
| `scan.verdictLine.cant_tell` | I can't tell if this is a scam. Don't tap, pay or share anything yet. Ask someone you trust, or call your bank on the number on your card. | આ છેતરપિંડી છે કે નહીં તે હું કહી શકતો નથી. હમણાં કંઈ દબાવશો નહીં, પૈસા ભરશો નહીં કે કંઈ શેર કરશો નહીં. ભરોસાની વ્યક્તિને પૂછો, અથવા કાર્ડ પરના નંબર પર બેંકને ફોન કરો. |
| `scan.noticeLine.otp` | This message only brings you a code. If you did not ask for it, or someone on the phone wants it, tell nobody and cut the call. | આ મેસેજ ફક્ત કોડ આપે છે. તમે કોડ માંગ્યો ન હોય, અથવા ફોન પર કોઈ તે માંગે, તો કોઈને ન કહો અને ફોન કાપી નાખો. |
| `scan.noticeLine.debit` | This looks like a message about money leaving your account. If you did not do this, call the bank on the number on your card now, then call 1930. | આ મેસેજ તમારા ખાતામાંથી પૈસા ગયા તે વિશે લાગે છે. તમે આ ન કર્યું હોય, તો હમણાં જ કાર્ડ પરના નંબર પર બેંકને ફોન કરો, પછી 1930 પર ફોન કરો. |
| `scan.noticeLine.credit` | This looks like a message about money coming in. Check it in your passbook or bank app. If someone asks you to send it back, don't. Call your bank. | આ મેસેજ તમારા ખાતામાં પૈસા આવ્યા તે વિશે લાગે છે. પાસબુક કે બેંકની ઍપમાં તપાસો. કોઈ પૈસા પાછા મોકલવાનું કહે, તો ન મોકલો. બેંકને ફોન કરો. |
| `scan.noticeLine.info` | This looks like an ordinary notice. If you did not expect it, check in the bank's own app or at the branch. | આ સામાન્ય સૂચના લાગે છે. તમને તેની અપેક્ષા ન હોય, તો બેંકની પોતાની ઍપમાં કે શાખામાં તપાસો. |
| `scan.noticeLine.personal` | This looks like an everyday message from someone you know. If they later ask for money or a code, call them on the number you already have. | આ કોઈ ઓળખીતાનો રોજિંદો મેસેજ લાગે છે. પછી પૈસા કે કોડ માંગે, તો તમારી પાસે પહેલેથી છે તે નંબર પર તેમને ફોન કરો. |

## New since Samjho 2.0: screens and privacy (17)

| Id | English | Gujarati draft |
| --- | --- | --- |
| `ui.homeLede` | Ask any banking question in your own words, or check a call or message that worries you. | બેંકનો કોઈ પણ સવાલ તમારી ભાષામાં પૂછો, કે શંકાસ્પદ ફોન કે મેસેજ તપાસો. |
| `ui.homeCheckPaste` | Paste a message | મેસેજ ચોંટાડો |
| `ui.homeHelpTitle` | Lost money or shared an OTP? | પૈસા ગયા કે OTP આપી દીધો? |
| `ui.homeHelpHint` | See what to do right now | હમણાં શું કરવું તે જુઓ |
| `ui.homeHelpCallLabel` | Call 1930, the cyber fraud helpline | સાયબર છેતરપિંડી હેલ્પલાઇન 1930 પર ફોન કરો |
| `ui.homeLearnTitle` | Keep learning | શીખતા રહો |
| `ui.learnGroupBasics` | Banking basics | બેંકના મૂળ શબ્દો |
| `ui.learnGroupScams` | Common scam tricks | છેતરપિંડીની રીતો |
| `companion.trustStrip` | Your progress stays on this phone | તમારી પ્રગતિ આ ફોનમાં જ રહે છે |
| `companion.privacyPoints.3` | When AI help is switched on, the words you type or say and the last few lines of the conversation are sent to an AI service (Anthropic) to understand them, after numbers that look like a code are hidden. If you check a screenshot, the whole picture is sent there, so cover any code or account number first. Samjho does not keep either; Anthropic's own data policy applies. | AI ની મદદ ચાલુ હોય ત્યારે, તમે લખેલા કે બોલેલા શબ્દો અને વાતચીતની છેલ્લી થોડી લીટીઓ સમજવા માટે AI સેવા (Anthropic)ને મોકલાય છે. તે પહેલાં કોડ જેવા દેખાતા નંબર છુપાવાય છે. તમે સ્ક્રીનશૉટ તપાસો તો આખો ફોટો ત્યાં મોકલાય છે, એટલે પહેલાં કોડ કે ખાતા નંબર ઢાંકી દો. સમજો આમાંથી કંઈ રાખતું નથી; Anthropic ની પોતાની નીતિ લાગુ પડે છે. |
| `companion.privacyPoints.4` | To stop misuse, the server counts how much AI help each visitor uses in a day. It counts under a scrambled code, not your name, your number or your words. | દુરુપયોગ રોકવા માટે, એક દિવસમાં કોણે AI ની કેટલી મદદ લીધી તે સર્વર ગણે છે. આ ગણતરી એક ગુપ્ત સંકેતથી થાય છે; તેમાં તમારું નામ, નંબર કે શબ્દો હોતા નથી. |
| `companion.privacyPoints.5` | When Samjho reads aloud or translates, the text is sent to Sarvam. | સમજો મોટેથી વાંચે કે અનુવાદ કરે ત્યારે તે લખાણ Sarvam ને મોકલાય છે. |
| `companion.privacyAudio` | Your progress and settings stay on this phone. I listen only when you tap the mic. Your voice goes to a service called Sarvam to turn it into text. Your words, and any screenshot you check, can go to an AI service called Anthropic to understand them. Samjho does not keep them. So never say or show a code. There are no ads and no tracking. You can delete everything with one button in Settings. | તમારી પ્રગતિ અને સેટિંગ્સ આ ફોનમાં જ રહે છે. તમે માઇક દબાવો ત્યારે જ હું સાંભળું છું. તમારો અવાજ લખાણમાં ફેરવવા માટે Sarvam નામની સેવાને મોકલાય છે. તમારા શબ્દો, અને તમે તપાસો તે સ્ક્રીનશૉટ, સમજવા માટે Anthropic નામની AI સેવાને મોકલાઈ શકે છે. સમજો તેમને રાખતું નથી. એટલે કોઈ કોડ ન બોલો કે ન બતાવો. અહીં જાહેરાત નથી, ટ્રેકિંગ નથી. સેટિંગ્સમાં એક બટનથી બધું ભૂંસી શકાય છે. |
| `safety.pasteBtn` | Paste | ચોંટાડો |
| `safety.moreDetails` | More details | વધુ સમજણ |
| `safety.inputHint` | Paste the message here, or write what happened. | મેસેજ અહીં ચોંટાડો, કે શું થયું તે લખો. |
| `safety.orSay` | or say it | અથવા બોલીને કહો |

## Already in 2.0, but missing from the review sheet until now (73)

| Id | English | Gujarati draft |
| --- | --- | --- |
| `scan.cardTitle` | Check a screenshot | સ્ક્રીનશૉટ તપાસો |
| `scan.cardHint` | Got a strange WhatsApp or SMS? Share a photo of it. No typing needed. | કોઈ અજાણ્યો WhatsApp કે SMS આવ્યો? તેનો ફોટો મોકલો. લખવાની જરૂર નથી. |
| `scan.choosePhoto` | Choose a screenshot | સ્ક્રીનશૉટ પસંદ કરો |
| `scan.takePhoto` | Take a photo | ફોટો પાડો |
| `scan.howToTitle` | How do I take a screenshot? | સ્ક્રીનશૉટ કેવી રીતે લેવો? |
| `scan.howTo.0` | Take a screenshot of the message (press the power and volume-down buttons together). | મેસેજનો સ્ક્રીનશૉટ લો (પાવર અને અવાજ ઓછો કરવાનું બટન સાથે દબાવો). |
| `scan.howTo.1` | Tap “Choose a screenshot” and pick it. | “સ્ક્રીનશૉટ પસંદ કરો” દબાવો અને તે પસંદ કરો. |
| `scan.howTo.2` | Cover or crop out any OTP, PIN or account number first if you can. | શક્ય હોય તો પહેલાં OTP, PIN કે ખાતા નંબર ઢાંકી દો અથવા કાપી નાખો. |
| `scan.previewAlt` | The screenshot you chose | તમે પસંદ કરેલો સ્ક્રીનશૉટ |
| `scan.analyse` | Check this message | આ મેસેજ તપાસો |
| `scan.analysing` | Reading the message… | મેસેજ વાંચી રહ્યા છીએ… |
| `scan.changePhoto` | Choose another | બીજો પસંદ કરો |
| `scan.privacyNote` | The picture is sent once to our AI provider (Anthropic) to read the words. Samjho's server does not save it. Numbers like OTPs are hidden before the words are shown. | શબ્દો વાંચવા માટે ફોટો એક વાર અમારી AI સેવા (Anthropic) ને મોકલાય છે. સમજોનું સર્વર તેને સાચવતું નથી. શબ્દો બતાવતાં પહેલાં OTP જેવા નંબર છુપાવી દેવાય છે. |
| `scan.errors.unsupported_type` | Please choose a photo (JPG, PNG or WEBP). | કૃપા કરીને ફોટો પસંદ કરો (JPG, PNG કે WEBP). |
| `scan.errors.too_large` | This photo is too big. Please choose one under 5 MB, or crop it. | આ ફોટો બહુ મોટો છે. 5 MB થી નાનો પસંદ કરો, અથવા કાપી નાખો. |
| `scan.errors.too_small` | This file is too small to be a screenshot. Please choose another. | આ ફાઇલ સ્ક્રીનશૉટ માટે બહુ નાની છે. બીજો પસંદ કરો. |
| `scan.errors.missing` | Please choose a screenshot first. | પહેલાં સ્ક્રીનશૉટ પસંદ કરો. |
| `scan.errors.rate_limited` | Too many checks in a minute. Please wait a little and try again. | એક મિનિટમાં બહુ વાર તપાસ્યું. થોડી વાર રાહ જોઈને ફરી પ્રયત્ન કરો. |
| `scan.errors.budget_exhausted` | Screenshot checks are paused for today. Please type or speak what the message says. | આજે સ્ક્રીનશૉટ તપાસ બંધ છે. મેસેજમાં શું લખ્યું છે તે લખો કે બોલો. |
| `scan.errors.unreadable` | I could not read this message clearly. Please try a clearer screenshot, or type or speak what it says. | આ મેસેજ હું સ્પષ્ટ વાંચી ન શક્યો. વધુ સ્પષ્ટ સ્ક્રીનશૉટ મોકલો, અથવા તેમાં શું લખ્યું છે તે લખો કે બોલો. |
| `scan.errors.ai_off` | Reading screenshots is not switched on here. Please type or speak what the message says. | અહીં સ્ક્રીનશૉટ વાંચવાનું ચાલુ નથી. મેસેજમાં શું લખ્યું છે તે લખો કે બોલો. |
| `scan.errors.failed` | Something went wrong while reading the picture. Please try again, or type or speak what it says. | ફોટો વાંચતાં કંઈક ખોટું થયું. ફરી પ્રયત્ન કરો, અથવા તેમાં શું લખ્યું છે તે લખો કે બોલો. |
| `scan.verdict.stop` | STOP | રોકાઓ |
| `scan.verdict.safe_looking` | SAFE-LOOKING | સામાન્ય લાગે છે |
| `scan.verdictLine.stop` | Strong warning signs. Do not reply, tap links or share anything. | મજબૂત ચેતવણીના સંકેત છે. જવાબ ન આપો, લિંક ન દબાવો, કંઈ શેર ન કરો. |
| `scan.verdictLine.caution` | Something here needs checking. Call your bank on the number on your card first. | અહીં કંઈક તપાસવા જેવું છે. પહેલાં તમારા કાર્ડ પરના નંબર પર બેંકને ફોન કરો. |
| `scan.verdictLine.safe_looking` | No major warning signs found. This is not a guarantee. | મોટા ચેતવણીના સંકેત મળ્યા નથી. આ કોઈ ગેરંટી નથી. |
| `scan.notAGuarantee` | Samjho checks for known warning signs. It can miss things, so it never promises a message is safe. | સમજો જાણીતા ચેતવણીના સંકેત તપાસે છે. તે ભૂલ કરી શકે છે, તેથી મેસેજ સુરક્ષિત છે એવું ક્યારેય વચન આપતું નથી. |
| `scan.extractedTitle` | What the message says | મેસેજમાં શું લખ્યું છે |
| `scan.linksTitle` | Links in this message | આ મેસેજમાંની લિંક |
| `scan.linkReason.shortener` | A short link that hides where it really goes | ટૂંકી લિંક, જે ખરેખર ક્યાં જાય છે તે છુપાવે છે |
| `scan.linkReason.ip_address` | A link made of numbers instead of a name | નામને બદલે આંકડાવાળી લિંક |
| `scan.linkReason.odd_tld` | An unusual web address ending | અસામાન્ય વેબસાઇટ સરનામું |
| `scan.linkReason.bank_lookalike` | Uses a bank's name, but is not the bank's website | બેંકનું નામ વાપરે છે, પણ બેંકની વેબસાઇટ નથી |
| `scan.linkReason.punycode` | Letters that only look like normal letters | સામાન્ય અક્ષર જેવા દેખાતા જુદા અક્ષર |
| `scan.linkReason.userinfo` | A trick link: the real website is hidden after an @ | છેતરામણી લિંક: સાચી વેબસાઇટ @ પછી છુપાયેલી છે |
| `scan.linkReason.apk` | Downloads an app file directly | સીધી ઍપ ફાઇલ ડાઉનલોડ કરે છે |
| `scan.linkReason.messaging_link` | Takes you to a private chat | તમને ખાનગી ચૅટમાં લઈ જાય છે |
| `scan.linkReason.not_https` | Not a secure web page | સુરક્ષિત વેબ પેજ નથી |
| `scan.linkGeneric` | Do not tap links in messages. Open your bank's own app instead. | મેસેજમાંની લિંક ન દબાવો. તેને બદલે બેંકની પોતાની ઍપ ખોલો. |
| `scan.injectionWarning` | This message contains hidden instructions meant to fool a computer check. Real banks never do this. | આ મેસેજમાં કમ્પ્યુટર તપાસને છેતરવા માટે છુપી સૂચનાઓ છે. સાચી બેંક ક્યારેય આવું કરતી નથી. |
| `scan.reassuranceWarning` | The message insists it is safe or verified. Scammers often say this. | મેસેજ ભાર દઈને કહે છે કે તે સુરક્ષિત કે વેરિફાઇડ છે. છેતરનારા ઘણી વાર આવું કહે છે. |
| `scan.checkedBy.used` | Checked by Samjho's safety rules, with AI help to read it. | સમજોના સુરક્ષા નિયમોથી તપાસ્યું, વાંચવામાં AI ની મદદ લીધી. |
| `scan.checkedBy.unavailable` | Checked by Samjho's safety rules (AI help was not available). | સમજોના સુરક્ષા નિયમોથી તપાસ્યું (AI ની મદદ મળી નહીં). |
| `scan.checkedBy.not_asked` | Checked by Samjho's safety rules. | સમજોના સુરક્ષા નિયમોથી તપાસ્યું. |
| `scan.aiRaised` | The AI noticed extra warning signs, so the warning is stronger. | AI ને વધુ ચેતવણીના સંકેત દેખાયા, તેથી ચેતવણી વધુ મજબૂત છે. |
| `scan.askFollowUp` | Ask a question about this | આ વિશે સવાલ પૂછો |
| `scan.family.button` | Ask a family member for help | પરિવારના સભ્યની મદદ લો |
| `scan.family.confirmTitle` | Open WhatsApp? | WhatsApp ખોલીએ? |
| `scan.family.confirmBody` | This opens WhatsApp with a short message ready. You choose who to send it to, and you press send yourself. No screenshot, OTP or account number is included. | આનાથી ટૂંકા મેસેજ સાથે WhatsApp ખુલશે. કોને મોકલવો તે તમે પસંદ કરશો, અને મોકલો તમે જાતે દબાવશો. કોઈ સ્ક્રીનશૉટ, OTP કે ખાતા નંબર તેમાં નથી. |
| `scan.family.confirmYes` | Yes, open WhatsApp | હા, WhatsApp ખોલો |
| `scan.family.message` | Samjho found a suspicious banking message. Please call me and help me check it before I do anything. | સમજોને બેંકનો એક શંકાસ્પદ મેસેજ મળ્યો છે. હું કંઈ કરું તે પહેલાં મને ફોન કરીને તપાસવામાં મદદ કરો. |
| `scan.family.noContact` | Tip: add a family number in Settings to send it straight to them. | સૂચન: સેટિંગ્સમાં પરિવારનો નંબર ઉમેરો, તો સીધો તેમને મોકલાશે. |
| `scan.family.settingLabel` | Show “Ask a family member” after a warning | ચેતવણી પછી “પરિવારની મદદ લો” બતાવો |
| `scan.family.settingHint` | Only opens WhatsApp when you tap it and confirm. Nothing is sent automatically. | તમે દબાવો અને હા કહો ત્યારે જ WhatsApp ખૂલે છે. આપમેળે કંઈ મોકલાતું નથી. |
| `scan.feedback.title` | Was this helpful? (optional) | શું આ મદદરૂપ હતું? (મરજિયાત) |
| `scan.feedback.understood` | Did you understand the explanation? | સમજૂતી સમજાઈ? |
| `scan.feedback.knewAction` | Do you know what to do now? | હવે શું કરવું તે ખબર છે? |
| `scan.feedback.useful` | Was the warning useful? | ચેતવણી ઉપયોગી હતી? |
| `scan.feedback.confident` | Do you feel confident using Samjho? | સમજો વાપરવામાં વિશ્વાસ લાગે છે? |
| `scan.feedback.neededFamily` | Did you need help from family? | પરિવારની મદદની જરૂર પડી? |
| `scan.feedback.thanks` | Thank you. Your answers stay on this phone. | આભાર. તમારા જવાબ આ ફોનમાં જ રહે છે. |
| `scan.feedback.privacy` | Only yes/no answers are saved, on this phone. Not the message. | ફક્ત હા/ના જવાબ આ ફોનમાં સચવાય છે. મેસેજ નહીં. |
| `scan.spokenStop` | This message is suspicious. A bank never asks for your OTP. Do not tap any link and do not share your OTP. | આ મેસેજ શંકાસ્પદ છે. બેંક ક્યારેય તમારો OTP માંગતી નથી. કોઈ લિંક પર ક્લિક ન કરો અને OTP શેર ન કરો. |
| `scan.partner.offeredBy` | Offered to you by | તમારા માટે રજૂ કરનાર |
| `scan.partner.call` | Call | ફોન કરો |
| `scan.weekly.title` | New scam alert (checked by a person) | નવી છેતરપિંડીની ચેતવણી (વ્યક્તિએ તપાસેલી) |
| `scan.weekly.source` | Source | સ્રોત |
| `scan.weekly.reviewed` | Checked by | તપાસનાર |
| `scan.weekly.check` | Check my answer | મારો જવાબ તપાસો |
| `scan.weekly.right` | Right! That keeps you safe. | સાચું! આ રીતે તમે સુરક્ષિત રહો છો. |
| `scan.weekly.wrong` | Not quite. Read the lesson again: cut the call, send nothing, call 1930. | બરાબર નથી. પાઠ ફરી વાંચો: ફોન કાપો, કંઈ ન મોકલો, 1930 પર ફોન કરો. |
| `scan.weekly.none` | No new lesson this week. Your saved lessons are below. | આ અઠવાડિયે નવો પાઠ નથી. તમારા સાચવેલા પાઠ નીચે છે. |

The check for scams also uses new Gujarati and romanised **keywords** (for example ગુનો, નાખી દીધ, chalu rakho). They are never shown, but a speaker can suggest words people really use: see `src/engine/safety.ts`, `notice.ts` and `sideQuestion.ts`.
