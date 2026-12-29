// Strings for "your people" and the livelier lesson steps.
// Gujarati is a DRAFT (new in this redesign) and is listed for review.
import { pickStrings } from "./extra/registry";
import type { LanguageCode } from "./languages";
import type { Relation } from "@/lib/people";

export type PersonalStrings = {
  setupTitle: string;
  setupBody: string;
  setupPrivacy: string;
  nameLabel: string;
  namePlaceholder: string;
  relationLabel: string;
  relations: Record<Relation, string>;
  add: string;
  addAnother: string;
  done: string;
  remove: string;
  edit: string;
  later: string;
  peopleTitle: string;
  withPerson: (name: string) => string;
  withSomeone: string;
  addPeopleCta: string;
  gameTitle: string;
  gameHint: string;
  trueBtn: string;
  falseBtn: string;
  right: string;
  notQuite: string;
  itIsTrue: string;
  itIsFalse: string;
  gameDone: (right: number, total: number) => string;
  guideSays: string;
  privacyPeopleTitle: string;
  privacyPeople: string;
};

const en: PersonalStrings = {
  setupTitle: "Who is in your life?",
  setupBody: "Tell me a few names, like a grandchild or a neighbour. I'll explain banking with them in the story, so it feels familiar.",
  setupPrivacy: "Names stay only on this phone. They are never sent anywhere, and never read aloud.",
  nameLabel: "Name",
  namePlaceholder: "e.g. Raju",
  relationLabel: "Who is this?",
  relations: { grandson: "Grandson", granddaughter: "Granddaughter", son: "Son", daughter: "Daughter", husband: "Husband", wife: "Wife", friend: "Friend", neighbour: "Neighbour" },
  add: "Add",
  addAnother: "Add one more",
  done: "Done",
  remove: "Remove",
  edit: "Change",
  later: "Not now",
  peopleTitle: "Your people",
  withPerson: (name) => `With ${name}`,
  withSomeone: "With someone you know",
  addPeopleCta: "Add your family, and I'll explain with them",
  gameTitle: "Quick game: true or false?",
  gameHint: "Tap your answer. There is no score to lose.",
  trueBtn: "True",
  falseBtn: "False",
  right: "Yes, that's right!",
  notQuite: "Not quite.",
  itIsTrue: "This one is true.",
  itIsFalse: "This one is false.",
  gameDone: (r, t) => `${r} of ${t} right. Well done for trying them all.`,
  guideSays: "Samjho says",
  privacyPeopleTitle: "Names of your family and friends",
  privacyPeople: "If you add names for lessons, they are kept only in this phone's browser. They are not sent to the AI or to any server, and the Listen button reads the story without the name. Deleting all data on the settings page removes them.",
};

const gu: PersonalStrings = {
  setupTitle: "તમારા જીવનમાં કોણ કોણ છે?",
  setupBody: "થોડાં નામ કહો, જેમ કે પૌત્ર કે પાડોશી. હું વાર્તામાં એમના નામથી બેંકિંગ સમજાવીશ, જેથી વાત જાણીતી લાગે.",
  setupPrivacy: "નામ ફક્ત આ ફોનમાં જ રહે છે. ક્યાંય મોકલાતાં નથી, અને મોટેથી વંચાતાં નથી.",
  nameLabel: "નામ",
  namePlaceholder: "દા.ત. રાજુ",
  relationLabel: "એ તમારા કોણ છે?",
  relations: { grandson: "પૌત્ર", granddaughter: "પૌત્રી", son: "દીકરો", daughter: "દીકરી", husband: "પતિ", wife: "પત્ની", friend: "મિત્ર", neighbour: "પાડોશી" },
  add: "ઉમેરો",
  addAnother: "એક વધુ ઉમેરો",
  done: "થઈ ગયું",
  remove: "કાઢી નાખો",
  edit: "બદલો",
  later: "હમણાં નહીં",
  peopleTitle: "તમારા લોકો",
  withPerson: (name) => `${name} સાથે સમજો`,
  withSomeone: "કોઈ જાણીતા સાથે સમજો",
  addPeopleCta: "પરિવારનાં નામ ઉમેરો, હું એમની સાથે સમજાવીશ",
  gameTitle: "નાની રમત: સાચું કે ખોટું?",
  gameHint: "તમારો જવાબ દબાવો. અહીં કોઈ માર્ક કપાતા નથી.",
  trueBtn: "સાચું",
  falseBtn: "ખોટું",
  right: "હા, બરાબર!",
  notQuite: "થોડું ચૂકી ગયા.",
  itIsTrue: "આ વાત સાચી છે.",
  itIsFalse: "આ વાત ખોટી છે.",
  gameDone: (r, t) => `${t}માંથી ${r} સાચા. બધા પ્રયત્ન કર્યા, શાબાશ!`,
  guideSays: "સમજો કહે છે",
  privacyPeopleTitle: "તમારા પરિવાર અને મિત્રોનાં નામ",
  privacyPeople: "પાઠ માટે તમે જે નામ ઉમેરો, તે ફક્ત આ ફોનના બ્રાઉઝરમાં જ રહે છે. એ AI કે કોઈ સર્વરને મોકલાતાં નથી, અને સાંભળો બટન વાર્તા નામ વગર વાંચે છે. સેટિંગ્સમાં બધો ડેટા કાઢી નાખવાથી એ પણ નીકળી જાય છે.",
};

export const PERSONAL_STRINGS_GU_DRAFT = gu;

/** Hindi and other preview languages read their translated text when there is some, else English. */
export function getPersonalStrings(lang: LanguageCode | string): PersonalStrings {
  return pickStrings("personal", lang, gu, en);
}
