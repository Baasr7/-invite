// Public invitation details. Keep private data and credentials out of this file.
export default {
  bride: {
    name: 'Dr Suhana Ciyad', first: 'Suhana', parents: 'Ciyad & Simy',
    grandparents: ['Late K M Syed Muhammad & Late Mariya Umma', 'Late Ummer Kutty & Thahira'],
    address: ['Mattakkombanal House', 'Nadackal PO, Erattupetta']
  },
  groom: {
    name: 'Dr Sakeer Hassan', first: 'Sakeer', parents: 'Saidu Muhammed and Sakeenath Beegum',
    grandparents: ['Late V S Hassan Rawther and Late Fathima Beevi', 'Late E N Shahul Hameed and Late Nabeesa Beevi'],
    address: ['Vettiyanickal House', 'Kanakappalam P O, Erumeli']
  },
  monogram: ['S', 'S'], // Typeset initials until artwork is supplied.
  blessing: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  // Proof wording. Replace with the families’ approved text before publication.
  invitation: 'Together with our families, we invite you to join us for our Nikkah. We would be honoured by your presence, your prayers and your blessings.',
  closing: 'Thank you for sharing in our happiness. Please remember us in your prayers.',
  closingBlessing: {
    arabic:'بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
    translation:'May Allah bless you both and unite you in goodness.'
  },
  compliments: 'Best compliments from Siyana and Safwana',
  timezone: 'Asia/Kolkata',
  primaryCeremony: 'nikkah', // Also determines the countdown target.
  ceremonies: [{id:'nikkah', name:'Nikkah', start:'2027-01-24T11:30:00+05:30', venue:'century'}],
  venues: [{id:'century', name:'Century Staples Convention Centre', address:['Nadackal P.O', 'Erattupetta'], mapsUrl:null}],
  // Optional {name, phone: '+…', whatsapp: '+…'}. Use international numbers.
  contacts: [],
  rsvp: {endpoint:'/api/rsvp', maxAccompanying:99},
  sharing: {
    title:'Suhana & Sakeer · Nikkah Invitation',
    description:'Join the families of Dr Suhana Ciyad and Dr Sakeer Hassan for their Nikkah on 24 January 2027 in Erattupetta.',
    canonicalUrl:null, imageUrl:'/invitation.jpg', index:false
  },
  genieScroll: {enabled:true, intensity:0.105, maximumPinch:0.16, stiffness:175, damping:23, mass:0.8, mobileIntensityMultiplier:0.62}
};
