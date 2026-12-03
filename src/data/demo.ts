export type Platform = 'YouTube' | 'Facebook' | 'TikTok' | 'Instagram';

export type Trend = {
  id: string;
  topic: string;
  translation: string;
  category: string;
  growth: number;
  score: number;
  sources: Platform[];
  sampleSize: number;
};

export const trendData: Trend[] = [
  { id: 't1', topic: 'ဖုန်းအသစ်နှင့် နည်းပညာ', translation: 'Smartphones & technology', category: 'Technology', growth: 42, score: 91, sources: ['YouTube', 'TikTok'], sampleSize: 184 },
  { id: 't2', topic: 'အိမ်တွင်းချက်ပြုတ်နည်း', translation: 'Home cooking ideas', category: 'Food', growth: 31, score: 86, sources: ['Facebook', 'TikTok'], sampleSize: 126 },
  { id: 't3', topic: 'အင်္ဂလိပ်စာ လေ့လာခြင်း', translation: 'Learning English', category: 'Education', growth: 24, score: 79, sources: ['YouTube', 'Facebook'], sampleSize: 98 },
  { id: 't4', topic: 'ခရီးသွားနေရာအသစ်များ', translation: 'New travel destinations', category: 'Lifestyle', growth: 18, score: 73, sources: ['Instagram', 'Facebook'], sampleSize: 76 },
];

export const weeklyViews = [
  { day: 'Mon', views: 4200, engagement: 310 },
  { day: 'Tue', views: 5100, engagement: 380 },
  { day: 'Wed', views: 4700, engagement: 350 },
  { day: 'Thu', views: 6300, engagement: 470 },
  { day: 'Fri', views: 7100, engagement: 530 },
  { day: 'Sat', views: 8900, engagement: 690 },
  { day: 'Sun', views: 8200, engagement: 620 },
];

export const topPosts = [
  { title: 'ဖုန်းအသစ်ဝယ်မယ်ဆိုရင် သိထားသင့်တဲ့ အချက် ၅ ချက်', platform: 'YouTube', views: '18.4K', engagement: '8.2%', status: 'Demo' },
  { title: 'အိမ်မှာ လွယ်လွယ်ကူကူ ချက်လို့ရတဲ့ ဟင်းလျာ ၃ မျိုး', platform: 'TikTok', views: '12.7K', engagement: '9.1%', status: 'Demo' },
  { title: 'Learn 10 useful English phrases every day', platform: 'Facebook', views: '9.3K', engagement: '6.8%', status: 'Demo' },
];
