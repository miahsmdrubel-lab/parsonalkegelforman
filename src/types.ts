export interface Exercise {
  id: number;
  name: string;
  enName: string;
  purpose: string;
  medicalValue: string;
  targetMuscle: string;
  poseName: 'quick_flicks' | 'deep_hold' | 'elevator' | 'glute_bridge' | 'clamshell' | 'bird_dog' | 'dead_bug' | 'cat_cow' | 'butterfly' | 'deep_squat' | 'child_pose';
  actionInstructions: string;
  muscleLabel: string;
}

export const EXERCISES: Exercise[] = [
  {
    id: 1,
    name: "কুইক ফ্লিকস",
    enName: "Quick Flicks",
    purpose: "পেলভিক ফ্লোর ও রিফ্লেক্স অ্যাক্টিভেশন",
    medicalValue: "BC ও PC পেশীর দ্রুত সক্রিয়তা বৃদ্ধি করে বীর্য স্খলনের তাত্ক্ষণিক নিয়ন্ত্রণ ক্ষমতা বাড়ায়।",
    targetMuscle: "পেলভিক ফ্লোর পেশী (PC & BC Muscle)",
    poseName: "quick_flicks",
    actionInstructions: "দ্রুত সংকোচন করুন এবং ছেড়ে দিন।",
    muscleLabel: "পেলভিক ফ্লোর (BC/PC)"
  },
  {
    id: 2,
    name: "দ্য ডিপ হোল্ড",
    enName: "The Deep Hold",
    purpose: "দীর্ঘমেয়াদী পেশী সহনশীলতা ও টাইমিং বৃদ্ধি",
    medicalValue: "৭-১০ সেকেন্ড পর্যন্ত গভীর সংকোচন ধরে রেখে দ্রুত স্খলনের সংকেত বা ইনভলান্টারি রিফ্লেক্স দমন করতে শেখায়।",
    targetMuscle: "গভীর পেলভিক ফ্লোর পেশী",
    poseName: "deep_hold",
    actionInstructions: "৭-১০ সেকেন্ড শক্ত করে ধরে রাখুন, তারপর ধীরে ছেড়ে দিন।",
    muscleLabel: "পেলভিক ফ্লোর (BC/PC)"
  },
  {
    id: 3,
    name: "দ্য এলিভেটর",
    enName: "The Elevator",
    purpose: "পেশীর সূক্ষ্ম নিয়ন্ত্রণ ও লেভেলিং",
    medicalValue: "পেশী ৪টি ধাপে লিফটের মতো ধীরে ধীরে সংকুচিত করা শিখিয়ে পেশীর স্বয়ংক্রিয় ক্ষমতার ওপর পূর্ণ নিয়ন্ত্রণ দেয়।",
    targetMuscle: "পেলভিক স্ফিংক্টার পেশী",
    poseName: "elevator",
    actionInstructions: "ধীরে ধীরে শক্ত করুন, আরও শক্ত করুন, সর্বোচ্চ পর্যায়ে নিন, তারপর ছেড়ে দিন।",
    muscleLabel: "পেলভিক ফ্লোর (BC/PC)"
  },
  {
    id: 4,
    name: "গ্লুট ব্রিজ",
    enName: "Glute Bridges",
    purpose: "শারীরিক রক্ত সঞ্চালন ও টেস্টোস্টেরন বৃদ্ধি",
    medicalValue: "পাছা ও কোমর উঠিয়ে পেলভিক এরিয়াতে রক্তপ্রবাহ বৃদ্ধি করে এবং টেস্টোস্টেরন লেভেল বাড়িয়ে কঠোরতা (ED) দূর করে।",
    targetMuscle: "গ্লুটস (Glutes) ও পেলভিক পেশী",
    poseName: "glute_bridge",
    actionInstructions: "হিপ উপরে তুলুন এবং গ্লুট পেশী সংকুচিত করুন।",
    muscleLabel: "গ্লুটস এবং পাছার পেশী"
  },
  {
    id: 5,
    name: "ক্লামশেল",
    enName: "Clamshell",
    purpose: "হিপ স্ট্যাবিলিটি ও পেলভিক ব্যালান্স",
    medicalValue: "হিপ জয়েন্ট ও গ্লুটিয়াস মিডিয়াস শক্তিশালী করে পেলভিক অঞ্চলের আর্টারিয়াল রক্তপ্রবাহ সহজ করে।",
    targetMuscle: "পার্শ্ববর্তী হিপ রোটেশন পেশী",
    poseName: "clamshell",
    actionInstructions: "হাঁটু খুলুন ও বন্ধ করুন, হিপ স্থির রাখুন।",
    muscleLabel: "হিপ জয়েন্ট ও কোমর পেশী"
  },
  {
    id: 6,
    name: "বার্ড-ডগ",
    enName: "Bird-Dog",
    purpose: "কোর ও পেলভিক গায়রেক্ট ভারসাম্য",
    medicalValue: "মেরুদণ্ড সোজা রেখে কোর শক্তিশালী করে, যা মিলনের সময় শরীরের দীর্ঘমেয়াদী কোমর ব্যালান্স নিশ্চিত করে।",
    targetMuscle: "লোয়ার ব্যাক ও গভীর কোর পেশী",
    poseName: "bird_dog",
    actionInstructions: "হাত ও বিপরীত পা সোজা প্রসারিত করুন।",
    muscleLabel: "লোয়ার ব্যাক ও গভীর কোর"
  },
  {
    id: 7,
    name: "ডেড বাগ",
    enName: "Dead Bug",
    purpose: "গভীর তলপেট কোর শক্তিশালীকরণ",
    medicalValue: "তলপেটের গভীর ট্রান্সভার্স অ্যাবডোমিনিস পেশী নিয়ন্ত্রণ করে স্থায়িত্ব বাড়ায় এবং চাপ সহ্য করার শক্তি দেয়।",
    targetMuscle: "তলপেট ও কোর (Transversus Abdominis)",
    poseName: "dead_bug",
    actionInstructions: "কোর শক্ত রাখুন এবং নিয়ন্ত্রিতভাবে হাত-পা নড়ান।",
    muscleLabel: "গভীর তলপেট ও কোর"
  },
  {
    id: 8,
    name: "ক্যাট-কাউ স্ট্রেচ",
    enName: "Cat-Cow Stretch",
    purpose: "মেরুদণ্ড নমনীয়তা ও পেলভিক ফ্লেক্স",
    medicalValue: "পেলভিক অংশের পেশীর জড়তা দূর করে এবং সেখানে রক্ত ও পুষ্টি সরবরাহকারী স্নায়ুগুলোর কার্যক্ষমতা বাড়ায়।",
    targetMuscle: "মেরুদণ্ড, কশেরুকা ও পেলভিক বেল্ট",
    poseName: "cat_cow",
    actionInstructions: "মেরুদণ্ড ধীরে বাঁকান এবং প্রসারিত করুন।",
    muscleLabel: "মেরুদণ্ড ও শ্রোণীচক্র"
  },
  {
    id: 9,
    name: "বাটারফ্লাই স্ট্রেচ",
    enName: "Butterfly Stretch",
    purpose: "হিপ জয়েন্ট ও কুঁচকির পেশী রিল্যাক্সেশন",
    medicalValue: "অতিরিক্ত শক্ত বা হাইপারটোনিক পেলভিক ফ্লোর পেশীকে শিথিল করে, যা অনেক ক্ষেত্রে দ্রুত বীর্যপাতের মূল কারণ।",
    targetMuscle: "হিপ অ্যাডাক্টর ও কুঁচকির পেশী",
    poseName: "butterfly",
    actionInstructions: "গভীর শ্বাস নিন এবং হিপ ধীরে খুলুন।",
    muscleLabel: "হিপ জয়েন্ট ও কুঁচকি"
  },
  {
    id: 10,
    name: "ডিপ স্কোয়াট হোল্ড",
    enName: "Deep Squats Hold",
    purpose: "পেশীর চূড়ান্ত স্ট্রেচিং ও এনজাইটি নিয়ন্ত্রণ",
    medicalValue: "পেলভিক ফ্লোর পেশীর সর্বোত্তম প্রসারণ ঘটায় এবং পারফরম্যান্স এনজাইটি বা মানসিক চাপ দূর করে স্নায়ুতন্ত্র শান্ত করে।",
    targetMuscle: "কোয়াড্রিসেপস, হ্যামস্ট্রিং ও পেলভিক প্রসারণ",
    poseName: "deep_squat",
    actionInstructions: "স্কোয়াট অবস্থানে স্থির থাকুন এবং রিল্যাক্স করুন।",
    muscleLabel: "পেলভিক ফ্লোর প্রসারণ"
  },
  {
    id: 11,
    name: "চাইল্ডস পোজ",
    enName: "Child's Pose",
    purpose: "মাইন্ড-বডি রিলাক্সেশন ও কুল ডাউন",
    medicalValue: "কর্টিসল হরমোন কমিয়ে স্নায়ুতন্ত্রকে রিসেট করে এবং গভীর মনস্তাত্ত্বিক কূল ডাউন নিশ্চিত করে সেশন সম্পন্ন করে।",
    targetMuscle: "গ্লুটস, লোয়ার ব্যাক ও পুরো শরীর শিথিলকরণ",
    poseName: "child_pose",
    actionInstructions: "সম্পূর্ণ শরীর শিথিল করুন এবং ধীরে শ্বাস নিন।",
    muscleLabel: "গ্লুটস ও সম্পূর্ণ পিঠ শিথিল"
  }
];
