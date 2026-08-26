export const doctors = [
  {
    id: 'arjun-sharma', name: 'Dr. Arjun Sharma', degree: 'MBBS, MD', specialty: 'Cardiology', department: 'Cardiology',
    experience: 12, fee: 800, rating: 4.9, reviews: 186, availableToday: true, availableTomorrow: true,
    days: 'Mon - Sat', languages: ['English','Hindi','Bengali'],
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=900&q=80',
    bio: 'Consultant cardiologist focused on preventive heart care, hypertension, rhythm disorders and evidence-based long-term treatment plans.',
    education: ['MD - Internal Medicine', 'DM - Cardiology'], awards: ['Clinical Excellence Award 2024'], memberships: ['Cardiological Society of India']
  },
  {
    id: 'meera-patel', name: 'Dr. Meera Patel', degree: 'MBBS, MD', specialty: 'Dermatology', department: 'Dermatology',
    experience: 9, fee: 650, rating: 4.8, reviews: 142, availableToday: true, availableTomorrow: false,
    days: 'Tue - Sun', languages: ['English','Hindi','Gujarati'],
    image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=900&q=80',
    bio: 'Dermatologist treating common and complex skin, hair and nail concerns with a practical and patient-friendly approach.',
    education: ['MD - Dermatology'], awards: ['Young Dermatologist Recognition'], memberships: ['IADVL']
  },
  {
    id: 'rahul-sen', name: 'Dr. Rahul Sen', degree: 'MBBS, DCH', specialty: 'Pediatrics', department: 'Pediatrics',
    experience: 10, fee: 600, rating: 4.9, reviews: 208, availableToday: false, availableTomorrow: true,
    days: 'Mon - Fri', languages: ['English','Hindi','Bengali'],
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=900&q=80',
    bio: 'Pediatrician providing preventive care, growth monitoring, vaccinations and treatment for acute childhood illnesses.',
    education: ['DCH - Pediatrics'], awards: ['Patient Choice Award'], memberships: ['Indian Academy of Pediatrics']
  },
  {
    id: 'ananya-roy', name: 'Dr. Ananya Roy', degree: 'MBBS, MS', specialty: 'Gynecology', department: 'Gynecology',
    experience: 14, fee: 900, rating: 4.7, reviews: 161, availableToday: true, availableTomorrow: true,
    days: 'Mon - Sat', languages: ['English','Hindi','Bengali'],
    image: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=900&q=80',
    bio: 'Obstetrician and gynecologist providing compassionate care across preventive health, pregnancy and women’s wellness.',
    education: ['MS - Obstetrics & Gynecology'], awards: ['Women’s Health Service Award'], memberships: ['FOGSI']
  },
  {
    id: 'vikram-kapoor', name: 'Dr. Vikram Kapoor', degree: 'MBBS, MS', specialty: 'Orthopedics', department: 'Orthopedics',
    experience: 16, fee: 850, rating: 4.8, reviews: 175, availableToday: false, availableTomorrow: true,
    days: 'Mon - Sat', languages: ['English','Hindi','Punjabi'],
    image: 'https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=900&q=80',
    bio: 'Orthopedic surgeon treating joint, sports and mobility concerns with conservative and surgical care pathways.',
    education: ['MS - Orthopedics'], awards: ['Orthopedic Care Distinction'], memberships: ['Indian Orthopaedic Association']
  },
  {
    id: 'sana-khan', name: 'Dr. Sana Khan', degree: 'BDS, MDS', specialty: 'Dental Care', department: 'Dental Care',
    experience: 8, fee: 500, rating: 4.8, reviews: 119, availableToday: true, availableTomorrow: true,
    days: 'Tue - Sun', languages: ['English','Hindi','Urdu'],
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=80',
    bio: 'Dental surgeon focused on preventive dentistry, restorative treatments and comfortable patient experiences.',
    education: ['MDS - Conservative Dentistry'], awards: ['Patient Comfort Award'], memberships: ['Indian Dental Association']
  }
]

export const departments = ['General Medicine','Cardiology','Dermatology','Pediatrics','Orthopedics','Gynecology','ENT','Dental Care']

export const slots = [
  {time:'9:00 AM', period:'Morning', available:true}, {time:'9:30 AM', period:'Morning', available:true},
  {time:'10:00 AM', period:'Morning', available:false}, {time:'10:30 AM', period:'Morning', available:true},
  {time:'11:00 AM', period:'Morning', available:true}, {time:'1:30 PM', period:'Afternoon', available:true},
  {time:'2:00 PM', period:'Afternoon', available:false}, {time:'3:30 PM', period:'Afternoon', available:true},
  {time:'4:00 PM', period:'Evening', available:true}, {time:'4:30 PM', period:'Evening', available:true},
  {time:'5:00 PM', period:'Evening', available:false}, {time:'5:30 PM', period:'Evening', available:true}
]

export const reviews = [
  {name:'Priya Das', doctor:'Dr. Arjun Sharma', rating:5, title:'Excellent experience', text:'The doctor listened carefully and explained the treatment plan in a very clear way.', verified:true},
  {name:'Amit Ghosh', doctor:'Clinic', rating:5, title:'Smooth appointment process', text:'Booking was quick, the staff were helpful and the clinic was clean and well organized.', verified:true},
  {name:'Riya Singh', doctor:'Dr. Meera Patel', rating:5, title:'Patient and reassuring', text:'I never felt rushed. My questions were answered patiently and the follow-up guidance was useful.', verified:true},
]

export const openingHours = [
  ['Monday','8:00 AM – 8:00 PM'],['Tuesday','8:00 AM – 8:00 PM'],['Wednesday','8:00 AM – 8:00 PM'],
  ['Thursday','8:00 AM – 8:00 PM'],['Friday','8:00 AM – 8:00 PM'],['Saturday','9:00 AM – 6:00 PM'],['Sunday','Emergency Only']
]
