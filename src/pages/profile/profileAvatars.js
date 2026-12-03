import photo from '../../assets/profile/avatar.png'
import cyan from '../../assets/avatar-sample.png'
import placeholder from '../../assets/user_round.png'

// The three looks a player's picture can have, keyed by the `avatar` saved on
// the player: a photo (black background), the cyan avatar, and the plain
// image placeholder. A player with no picture of their own gets the placeholder.
export const PLAYER_AVATARS = { photo, cyan, placeholder }

export const avatarFor = player => PLAYER_AVATARS[player?.avatar] ?? placeholder
