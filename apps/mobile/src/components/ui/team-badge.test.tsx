import { render, screen } from '@testing-library/react-native';

import { palette } from '@/theme/palette';

import { TeamBadge } from './team-badge';

describe('TeamBadge', () => {
  it('renders the team name over the team color with readable text', async () => {
    await render(<TeamBadge name="Design" colorHex="#F59E0B" />);

    const badge = screen.getByLabelText('Time Design');
    expect(badge).toHaveStyle({ backgroundColor: '#F59E0B' });
    expect(screen.getByText('Design')).toHaveStyle({ color: palette.neutral[900] });
  });

  it('uses white text on dark team colors', async () => {
    await render(<TeamBadge name="Mobile" colorHex="#312E81" size="md" />);

    expect(screen.getByText('Mobile')).toHaveStyle({ color: palette.white });
  });
});
