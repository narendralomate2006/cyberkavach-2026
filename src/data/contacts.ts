export interface Coordinator {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  photo: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const COORDINATORS: Coordinator[] = [
  {
    id: 'coord-1',
    name: 'TODO_COORDINATOR_1_NAME',
    role: 'TODO_COORDINATOR_1_ROLE',
    phone: 'TODO_COORDINATOR_1_PHONE',
    email: 'narendralomate2@gmail.com',
    photo: 'TODO_COORDINATOR_1_PHOTO',
  },
  {
    id: 'coord-2',
    name: 'TODO_COORDINATOR_2_NAME',
    role: 'TODO_COORDINATOR_2_ROLE',
    phone: 'TODO_COORDINATOR_2_PHONE',
    email: 'TODO_COORDINATOR_2_EMAIL',
    photo: 'TODO_COORDINATOR_2_PHOTO',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  { id: 'faq-attend', question: 'Who can attend?', answer: 'All (details for specific tracks coming soon).' },
  { id: 'faq-fee', question: 'Is there a fee?', answer: 'TODO_FAQ_FEE' },
  { id: 'faq-laptop', question: 'Do I need a laptop?', answer: 'TODO_FAQ_LAPTOP' },
  { id: 'faq-certs', question: 'Certificates?', answer: 'TODO_FAQ_CERTIFICATES' },
  { id: 'faq-food', question: 'Food?', answer: 'TODO_FAQ_FOOD' },
  { id: 'faq-accommodation', question: 'Accommodation?', answer: 'TODO_FAQ_ACCOMMODATION' },
];
