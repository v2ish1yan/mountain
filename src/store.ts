import { create } from 'zustand';

export interface Comment {
  id: string;
  mountainId: string;
  username: string;
  content: string;
  imageUrl?: string;
  timestamp: number;
}

export interface Mountain {
  id: string;
  name: string;
  description: string;
  lat: number;
  lng: number;
  altitude: number;
  coverImage: string;
}

const INITIAL_MOUNTAINS: Mountain[] = [
  {
    id: 'm1',
    name: '珠穆朗玛峰 (Mount Everest)',
    description: '世界第一高峰，海拔8848.86米，位于喜马拉雅山脉。',
    lat: 27.9881,
    lng: 86.9250,
    altitude: 8848,
    coverImage: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=Mount%20Everest%20majestic%20snowy%20peak%20with%20clear%20blue%20sky&image_size=landscape_16_9'
  },
  {
    id: 'm2',
    name: '乔戈里峰 (K2)',
    description: '世界第二高峰，海拔8611米，被公认为最难攀登的8000米级山峰。',
    lat: 35.8825,
    lng: 76.5133,
    altitude: 8611,
    coverImage: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=K2%20mountain%20peak%20dramatic%20lighting%20snow%20and%20clouds&image_size=landscape_16_9'
  },
  {
    id: 'm3',
    name: '富士山 (Mount Fuji)',
    description: '日本最高峰，海拔3776.24米，是日本的象征之一。',
    lat: 35.3606,
    lng: 138.7274,
    altitude: 3776,
    coverImage: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=Mount%20Fuji%20with%20cherry%20blossoms%20spring%20landscape&image_size=landscape_16_9'
  },
  {
    id: 'm4',
    name: '马特洪峰 (Matterhorn)',
    description: '阿尔卑斯山脉最著名的山峰之一，海拔4478米，以其独特的锥形外观闻名。',
    lat: 45.9763,
    lng: 7.6583,
    altitude: 4478,
    coverImage: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=Matterhorn%20mountain%20swiss%20alps%20golden%20hour%20reflection&image_size=landscape_16_9'
  }
];

interface AppState {
  viewMode: '3d' | '2d';
  setViewMode: (mode: '3d' | '2d') => void;
  selectedMountain: Mountain | null;
  setSelectedMountain: (mountain: Mountain | null) => void;
  comments: Comment[];
  addComment: (comment: Omit<Comment, 'id' | 'timestamp'>) => void;
}

export const useStore = create<AppState>((set) => {
  // Load comments from local storage
  const savedComments = localStorage.getItem('mountain_comments');
  const initialComments = savedComments ? JSON.parse(savedComments) : [];

  return {
    viewMode: '3d',
    setViewMode: (mode) => set({ viewMode: mode }),
    selectedMountain: null,
    setSelectedMountain: (mountain) => set({ selectedMountain: mountain }),
    comments: initialComments,
    addComment: (comment) => set((state) => {
      const newComment: Comment = {
        ...comment,
        id: Math.random().toString(36).substring(2, 9),
        timestamp: Date.now()
      };
      const updatedComments = [newComment, ...state.comments];
      localStorage.setItem('mountain_comments', JSON.stringify(updatedComments));
      return { comments: updatedComments };
    })
  };
});

export const mountains = INITIAL_MOUNTAINS;
