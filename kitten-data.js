// ==========================================
// KITTEN CARDS AND PROFILE DETAILS — EDIT HERE
// Add one object per kitten. Use empty strings or [] for details not ready yet.
// Photos should live in assets/kittens/.
// ==========================================
const appRoot = typeof window !== "undefined" ? window : globalThis;

appRoot.PAWS_KITTEN_STATUSES = {
  AVAILABLE: "Available",
  RETURNED_AVAILABLE: "Returned — Available",
  PENDING_INTEREST: "Pending Interest",
  ALMOST_AVAILABLE: "Almost Available",
  PRE_ADOPTED: "Pre-Adopted",
  COMING_SOON: "Coming Soon",
  ADOPTED: "Adopted"
};

appRoot.PAWS_AVAILABLE_KITTEN_STATUSES = new Set([
  appRoot.PAWS_KITTEN_STATUSES.AVAILABLE,
  appRoot.PAWS_KITTEN_STATUSES.RETURNED_AVAILABLE,
  appRoot.PAWS_KITTEN_STATUSES.PENDING_INTEREST
]);

appRoot.PAWS_KITTENS = [
  {
    "id": "diego",
    "bio": "Meet Diego! Diego is a super outgoing, playful boy who loves his toys, especially carrying them around in his mouth and proudly showing them off! He is quite the chatterbox and loves talking to his people, making sure he is always part of the conversation. He is incredibly social, loves attention, and is happiest when he is close to his favorite people. While he may not be the biggest snuggler, he is definitely a lap cat who will happily come looking for pets and affection when he is ready. If you are relaxing, chances are Diego will not be far behind! He is also harness-trained and loves exploring and going on walks around pet stores.",
    "name": "Diego",
    "image": "assets/kittens/diego-1797636114410-1.jpg",
    "gender": "Male",
    "photos": [
      "assets/kittens/diego-1797636114410-1.jpg",
      "assets/kittens/diego-1795720729378-1.jpg",
      "assets/kittens/diego-1795047984367-1.jpg",
      "assets/kittens/diego-1795720729328-1.jpg",
      "assets/kittens/diego-main.png",
      "assets/kittens/Diego-2.jpg",
      "assets/kittens/Diego-3.jpg",
      "assets/kittens/Diego-Paw.jpg",
      "assets/kittens/Diego-collage.jpg",
      "assets/kittens/Diego-4.png"
    ],
    "status": "Available",
    "pairing": {
      "type": "bonded",
      "kittenId": "valentina"
    },
    "birthday": "2026-03-24",
    "videoUrl": "",
    "idealHome": "Diego will do best in a loving home where he can get plenty of attention, affection, and opportunities to play. He's a playful, cuddly boy who would be happy with a single person or a family, with or without children. He should be fine with other cats with a proper introduction, and while he hasn't had direct experience with dogs, he may do well with a calm, cat-friendly dog if introductions are handled patiently. Most of all, Diego wants a home where he'll be loved, included, and given all the cuddles and attention he could ask for.",
    "profileUrl": "kittens/profile-template.html?id=diego",
    "description": "An outgoing, playful kitten who loves attention, adventure, and being part of the action.",
    "whereToMeet": "",
    "litterNumber": 11,
    "petfinderUrl": "https://www.petfinder.com/cat/diego-050b5d9b-599c-4483-98fc-b2957135ac14/ca/oakley/no-paws-left-behind-kitty-rescue-ca3018/details/",
    "compatibility": {
      "cats": "Yes — with proper introduction",
      "dogs": "Unknown — no direct experience",
      "olderChildren": "Yes",
      "youngerChildren": "Possibly — no direct experience"
    },
    "pairingPhotos": [
      "assets/kittens/diego-pair-1795036559761-1.jpg"
    ],
    "adoptionStatus": "Available",
    "healthChecklist": [
      "Neutered",
      "Fully vaccinated",
      "Dewormed",
      "Flea treated",
      "Microchipped",
      "Fostered and socialized"
    ],
    "eventInformation": "",
    "personalityTraits": [
      "Outgoing",
      "Playful",
      "Social",
      "Active",
      "Attention-loving",
      "Loves other cats"
    ],
    "adoptionRequirements": []
  },
  {
    "id": "valentina",
    "bio": "Meet Valentina! Valentina is a confident, outgoing girl with a bold personality and a whole lot of curiosity! She is not afraid of much and loves exploring everything around her. She is quite the chatterbox and always has something to say, whether she is right beside you or talking to you from across the house. She has an independent side and definitely knows what she wants, but she is also very affectionate and loves coming to her people for pets, attention, and lap time. She may not be the biggest snuggler, but she is always happy to keep you company and spend time with you. She is also harness-trained and loves going on walks and exploring pet stores.",
    "name": "Valentina",
    "image": "assets/kittens/valentina-1797636114452-2.jpg",
    "gender": "Female",
    "photos": [
      "assets/kittens/valentina-1797636114452-2.jpg",
      "assets/kittens/valentina-1795720729436-3.jpg",
      "assets/kittens/valentina-1795047984399-2.jpg",
      "assets/kittens/valentina-1795720729401-3.jpg",
      "assets/kittens/Valentina-1.png",
      "assets/kittens/Valentina-2.jpg",
      "assets/kittens/Valentina.4.jpg",
      "assets/kittens/Valentina-Paw.jpg",
      "assets/kittens/Valentina-collage.jpg",
      "assets/kittens/Valentina.3.png"
    ],
    "status": "Available",
    "pairing": {
      "type": "bonded",
      "kittenId": "diego"
    },
    "birthday": "2026-03-24",
    "videoUrl": "",
    "idealHome": "Valentina will do best in a loving home where she can get plenty of attention, affection, and cuddles. She's a sweet, affectionate girl who would be happy with a single person or a family, with or without children. She may do well with children, although she hasn't had direct experience with them. She should be fine with other cats with a proper introduction, and while she hasn't had direct experience with dogs, she may do well with a calm, cat-friendly dog if introductions are handled patiently. Most of all, Valentina wants a home where she'll be loved, included, and given all the attention she could ask for.",
    "profileUrl": "kittens/profile-template.html?id=valentina",
    "description": "A confident and affectionate kitten who loves attention and keeps the room full of energy.",
    "whereToMeet": "",
    "litterNumber": 11,
    "petfinderUrl": "https://www.petfinder.com/cat/valentina-5a9bf649-de45-4bcf-b4d1-e47000b82ce7/ca/oakley/no-paws-left-behind-kitty-rescue-ca3018/details/",
    "compatibility": {
      "cats": "Yes — with proper introduction",
      "dogs": "Unknown — no direct experience",
      "olderChildren": "Yes",
      "youngerChildren": "Possibly — no direct experience"
    },
    "pairingPhotos": [
      "assets/kittens/diego-pair-1795036559761-1.jpg"
    ],
    "adoptionStatus": "Available",
    "healthChecklist": [
      "Spayed",
      "Fully vaccinated",
      "Dewormed",
      "Flea treated",
      "Microchipped",
      "Fostered and socialized"
    ],
    "eventInformation": "",
    "personalityTraits": [
      "Confident",
      "Playful",
      "Curious",
      "Social",
      "Affectionate",
      "Vocal"
    ],
    "adoptionRequirements": []
  },
  {
    "id": "harvey",
    "bio": "Meet Harvey! Harvey is a big lovebug whose two favorite things in the world are people and food! He is incredibly affectionate, never turns down pets, and is almost always purring when you give him attention. He absolutely loves being picked up and will happily give you hugs whenever he gets the chance. Whether you are sitting on the couch, relaxing, or laying down, Harvey will almost always be right there beside you. He also loves playing with his toys and especially enjoys puzzle toys that let him work for his favorite treats. He is a BIG foodie who gets so excited for mealtime and is always ready for his next tasty snack!",
    "name": "Harvey",
    "image": "assets/kittens/harvey-1797636114488-3.jpg",
    "gender": "Male",
    "photos": [
      "assets/kittens/harvey-1797636114488-3.jpg",
      "assets/kittens/harvey-1795047984455-5.jpg",
      "assets/kittens/harvey-1795722335319-1.jpg",
      "assets/kittens/harvey-main.png",
      "assets/kittens/harvey-1793504031862-3.jpg",
      "assets/kittens/harvey-photo-2.png",
      "assets/kittens/harvey-photo-3.png",
      "assets/kittens/harvey-photo-4.png",
      "assets/kittens/harvey-photo-5.png",
      "assets/kittens/harvey-1795722335296-1.jpg"
    ],
    "status": "Available",
    "pairing": {
      "type": "bonded",
      "kittenId": "melody"
    },
    "birthday": "2026-04-19",
    "videoUrl": "",
    "idealHome": "Harvey will do best in a loving home with people who are ready for a very sweet kitten with lots of love to give. He would be happy with older children or even a single person who wants a cuddly companion. He's full of love and affection, and he hopes his future family is ready for all the sweetness he has to share. He should do well with other cats with a proper introduction, but a home without dogs and preferably without young children would be best for him. Most of all, Harvey wants a home where he'll be loved, cuddled, and treated like part of the family.",
    "profileUrl": "kittens/profile-template.html?id=harvey",
    "description": "A playful and people-focused kitten who is always ready to follow the action.",
    "whereToMeet": "",
    "litterNumber": 12,
    "petfinderUrl": "https://www.petfinder.com/cat/harvey-0f0b98a2-0b47-4449-97eb-349c1c9500b6/ca/oakley/no-paws-left-behind-kitty-rescue-ca3018/details/",
    "compatibility": {
      "cats": "Yes — with proper introduction",
      "dogs": "No",
      "olderChildren": "Yes",
      "youngerChildren": "Yes"
    },
    "pairingPhotos": [
      "assets/kittens/harvey-pair-1795036559807-3.jpg"
    ],
    "adoptionStatus": "Available",
    "healthChecklist": [
      "Neutered",
      "Fully vaccinated",
      "Dewormed",
      "Flea treated",
      "Microchipped",
      "Fostered and socialized"
    ],
    "eventInformation": "",
    "personalityTraits": [
      "Affectionate",
      "People-loving",
      "Playful",
      "Cuddly",
      "Food motivated",
      "Sweet"
    ],
    "pairingDescription": "Harvey and Melody are siblings, and these two tuxedo kittens are the sweetest twin duo! They love grooming each other, napping together, and playing side by side. When you see one, the other is never far behind.",
    "adoptionRequirements": []
  },
  {
    "id": "melody",
    "bio": "Meet Melody! Melody is a sweet, confident girl who absolutely adores people and loves being wherever they are! She never turns down pets, loves being picked up, and is always happy to come find you for attention, kisses, and a little extra love. She is incredibly affectionate and loves curling up with her people, whether you are relaxing on the couch or settling in for the night. Although she is still on the smaller side, she certainly does not let that slow her down and is always ready to join in on the fun! She loves playing, exploring, and spending time with her favorite people. She is also quite the foodie and gets especially excited for mealtime, treats, and just about anything tasty!",
    "name": "Melody",
    "image": "assets/kittens/melody-1797636114525-4.jpg",
    "gender": "Female",
    "photos": [
      "assets/kittens/melody-1797636114525-4.jpg",
      "assets/kittens/melody-1795722335368-3.jpg",
      "assets/kittens/melody-1795047984472-6.jpg",
      "assets/kittens/melody-1795722335337-3.jpg",
      "assets/kittens/melody-main.png",
      "assets/kittens/melody-photo-2.png",
      "assets/kittens/melody-photo-3.png",
      "assets/kittens/melody-photo-4.png",
      "assets/kittens/melody-photo-5.png",
      "assets/kittens/melody-photo-6.png"
    ],
    "status": "Available",
    "pairing": {
      "type": "bonded",
      "kittenId": "harvey"
    },
    "birthday": "2026-04-19",
    "videoUrl": "",
    "idealHome": "Melody will do best in a loving home with people who are ready to give her plenty of love, attention, and cuddles. She's a very sweet girl who would be happy with older children or a single person looking for an affectionate companion. She has so much love to share and hopes her future family is ready for all her cuddles and sweetness. She should be fine with other cats with a proper introduction, but a home without dogs would be best for her. Most of all, Melody wants a home where she'll feel safe, loved, and included as part of the family.",
    "profileUrl": "kittens/profile-template.html?id=melody",
    "description": "A bright, lively kitten with a sweet nature and an affectionate personality.",
    "whereToMeet": "",
    "litterNumber": 12,
    "petfinderUrl": "https://www.petfinder.com/cat/melody-e047bf81-ef41-4456-8ec4-b212aa61f721/ca/oakley/no-paws-left-behind-kitty-rescue-ca3018/details/",
    "compatibility": {
      "cats": "Yes — with proper introduction",
      "dogs": "No",
      "olderChildren": "Yes",
      "youngerChildren": "Yes"
    },
    "pairingPhotos": [
      "assets/kittens/harvey-pair-1795036559807-3.jpg"
    ],
    "adoptionStatus": "Available",
    "healthChecklist": [
      "Spayed",
      "Fully vaccinated",
      "Dewormed",
      "Flea treated",
      "Microchipped",
      "Fostered and socialized"
    ],
    "eventInformation": "",
    "personalityTraits": [
      "Sweet",
      "Confident",
      "Affectionate",
      "People-loving",
      "Fearless",
      "Playful"
    ],
    "pairingDescription": "Melody and Harvey are brother and sister, and they are the sweetest twin tuxedo kitten pair ever! They are very bonded and enjoy grooming one another, playing together, and curling up for naps. When one is around, the other is usually close by.",
    "adoptionRequirements": []
  }
];

if (typeof module !== "undefined") {
  module.exports = {
    PAWS_KITTEN_STATUSES: appRoot.PAWS_KITTEN_STATUSES,
    PAWS_AVAILABLE_KITTEN_STATUSES: appRoot.PAWS_AVAILABLE_KITTEN_STATUSES,
    PAWS_KITTENS: appRoot.PAWS_KITTENS
  };
}
