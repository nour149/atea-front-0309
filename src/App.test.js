import { render, screen } from '@testing-library/react';
import App from './App';

test('renders ATEA login portal when user is not signed in', () => {
  localStorage.clear();
  render(<App />);
  expect(screen.getByText(/Portail de Gestion des Besoins/i)).toBeInTheDocument();
});