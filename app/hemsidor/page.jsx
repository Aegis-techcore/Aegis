import { redirect } from 'next/navigation';

// Retain the existing mobile navigation link and open the relevant existing service.
export default function HemsidorPage() {
  redirect('/tjanster?service=fullstack');
}
