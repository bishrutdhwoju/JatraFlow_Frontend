import "reflect-metadata";
import { Transform } from "class-transformer";
import { IsEmail, IsString, Length, Matches, MaxLength, MinLength, ValidateBy } from "class-validator";

export class Recovery {
  @Transform(({ value }) => typeof value === "string" ? value.trim().toLowerCase() : value)
  @IsEmail({}, { message: "Enter a valid email address." })
  @MaxLength(254, { message: "Use at most 254 characters." })
  email!: string;
}

export class Login extends Recovery {
  @IsString()
  @Matches(/\S/u, { message: "Enter your password." })
  password!: string;
}

export class Registration extends Login {
  @Transform(({ value }) => typeof value === "string" ? value.trim() : value)
  @IsString()
  @Length(2, 80, { message: "Enter a name between 2 and 80 characters." })
  name!: string;

  @Matches(/\S/u, { message: "Include a non-space character." })
  @MinLength(8, { message: "Use at least 8 characters." })
  @ValidateBy({
    name: "bcryptLength",
    validator: {
      validate: (value: unknown) => typeof value === "string" &&
        new TextEncoder().encode(value).length <= 72,
      defaultMessage: () => "Use at most 72 UTF-8 bytes.",
    },
  })
  declare password: string;
}

export const schemas = { login: Login, register: Registration, "forgot-password": Recovery };
