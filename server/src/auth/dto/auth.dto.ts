import type {
  CurrentUserView,
  EmailInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  TokenInput,
} from '@vibely/shared'

export class RegisterDto implements RegisterInput {
  email: string
  username: string
  displayName: string
  password: string
}

export class LoginDto implements LoginInput {
  login: string
  password: string
  rememberMe: boolean
}

export class EmailDto implements EmailInput {
  email: string
}

export class TokenDto implements TokenInput {
  token: string
}

export class ResetPasswordDto implements ResetPasswordInput {
  token: string
  password: string
}

export class RegisterResponseDto {
  id: string
  username: string
}

export class LoginResponseDto {
  token: string
}

export class CurrentUserResponseDto implements CurrentUserView {
  id: string
  email: string
  username: string
  displayName: string
  avatarUrl: string | null
  headerUrl: string | null
}
