import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Login from './Login';
import API from '../services/api';

jest.mock('../services/api', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

describe('Login component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  it('switches between Login, Register, and Reset Password modes', () => {
    render(<Login onLoginSuccess={jest.fn()} />);

    fireEvent.click(screen.getByText(/S'inscrire ici/i));
    expect(screen.getByText(/Créer un Compte/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Se connecter/i));
    fireEvent.click(screen.getByText(/Mot de passe oublié/i));
    expect(screen.getByText(/Mot de passe oublié/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Envoyer le code/i })).toBeInTheDocument();
  });

  it('shows French error message when login fails', async () => {
    API.post.mockRejectedValueOnce({
      response: { data: { message: 'Invalid email or password' } },
    });

    render(<Login onLoginSuccess={jest.fn()} />);

    fireEvent.change(screen.getByPlaceholderText('nom@atea.tn'), {
      target: { name: 'email', value: 'user@atea.tn' },
    });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { name: 'password', value: 'wrongpass' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }));

    expect(await screen.findByText(/Adresse email ou mot de passe invalide/i)).toBeInTheDocument();
  });

  it('saves token and calls onLoginSuccess when login succeeds', async () => {
    const onLoginSuccess = jest.fn();
    API.post.mockResolvedValueOnce({
      data: {
        token: 'fake-jwt-token',
        user: { id: '1', name: 'Nour', role: 'employee' },
      },
    });

    render(<Login onLoginSuccess={onLoginSuccess} />);

    fireEvent.change(screen.getByPlaceholderText('nom@atea.tn'), {
      target: { name: 'email', value: 'nour@atea.tn' },
    });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { name: 'password', value: 'Secret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }));

    await waitFor(() => {
      expect(onLoginSuccess).toHaveBeenCalledWith({
        id: '1',
        name: 'Nour',
        role: 'employee',
      });
    });
    expect(localStorage.getItem('token')).toBe('fake-jwt-token');
  });
});