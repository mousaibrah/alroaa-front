import { paths } from "@/routes/paths";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { authErrorKey } from "../../auth/authError";
import { DEFAULT_COUNTRY_CODE, normalizePhoneNumber } from "../../utils/phone";
import { useAuth } from "../../auth/useAuth";
import { IMAGE_TYPES, MAX_IMAGE_MB, today } from "../../schemas/fields";
import {
  registerSchema,
  type RegisterFormValues,
} from "../../schemas/register.schema";
import { ErrorBanner } from "../common/ErrorBanner";
import FormField from "./FormField";
import PhoneField from "./PhoneField";
import type { VerifyEmailState } from "./VerifyEmailForm";

export default function RegisterForm() {
  const { t } = useTranslation();
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Where a guest was heading before being asked to sign up (see RequireAuth).
  const from = (
    location.state as { from?: { pathname: string; search?: string } } | null
  )?.from;
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    mode: "onTouched",
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      countryCode: DEFAULT_COUNTRY_CODE,
      phoneNumber: "",
      password: "",
      confirmPassword: "",
      gender: "0",
      dob: "",
      image: null,
    },
  });

  // Local preview of the picked picture (released when it changes).
  const image = useWatch({ control, name: "image" });
  const preview = useMemo(
    () => (image ? URL.createObjectURL(image) : null),
    [image],
  );
  useEffect(
    () => () => (preview ? URL.revokeObjectURL(preview) : undefined),
    [preview],
  );

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      // The account starts unverified: the backend emails a code and the code
      // screen logs the user in (then goes on to `from`).
      const verification = await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        countryCode: values.countryCode,
        phoneNumber: normalizePhoneNumber(values.phoneNumber),
        password: values.password,
        gender: Number(values.gender) as 0 | 1,
        dob: values.dob || undefined,
        image: values.image,
      });
      toast.success(t("toast.registered"));
      const state: VerifyEmailState = { ...verification, from };
      navigate(paths.verifyEmail, { state });
    } catch (error) {
      setServerError(authErrorKey(error));
    }
  };

  return (
    <>
      <h1>{t("register.title")}</h1>
      <p className="muted small">
        {t("register.haveAccount")}{" "}
        <Link to={paths.login} state={location.state}>
          {t("register.loginLink")}
        </Link>
      </p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <ErrorBanner message={serverError ? t(serverError as never) : null} />

        <Controller
          control={control}
          name="image"
          render={({ field, fieldState }) => (
            <div className="form-row flex flex-col items-center gap-2">
              <label
                htmlFor="image"
                className="group relative grid size-24 cursor-pointer place-items-center overflow-hidden rounded-full border-2 border-dashed border-primary/30 bg-sand text-primary transition hover:border-primary"
              >
                {preview ? (
                  <img
                    src={preview}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <Camera className="size-7" aria-hidden />
                )}
                <span className="sr-only">{t("register.image")}</span>
              </label>
              <input
                id="image"
                type="file"
                accept={IMAGE_TYPES.join(",")}
                className="sr-only"
                aria-invalid={fieldState.error ? true : undefined}
                onBlur={field.onBlur}
                onChange={(e) => field.onChange(e.target.files?.[0] ?? null)}
              />
              <p className="text-xs text-muted-foreground">
                {t("register.imageHint", { mb: MAX_IMAGE_MB })}
              </p>
              {field.value && (
                <button type="button" className="cursor-pointer border-0 bg-transparent p-0 font-bold text-primary disabled:cursor-default disabled:opacity-60"
                  onClick={() => field.onChange(null)}
                >
                  {t("register.removeImage")}
                </button>
              )}
              {fieldState.error?.message && (
                <p role="alert" className="text-sm text-destructive">
                  {t(fieldState.error.message as never, { mb: MAX_IMAGE_MB })}
                </p>
              )}
            </div>
          )}
        />

        <div className="form-grid-2">
          <FormField
            id="firstName"
            autoComplete="given-name"
            label={t("register.firstName")}
            error={errors.firstName?.message}
            {...register("firstName")}
          />
          <FormField
            id="lastName"
            autoComplete="family-name"
            label={t("register.lastName")}
            error={errors.lastName?.message}
            {...register("lastName")}
          />
        </div>
        <FormField
          id="email"
          type="email"
          dir="ltr"
          autoComplete="email"
          label={t("auth.email")}
          placeholder={t("auth.emailPlaceholder")}
          error={errors.email?.message}
          {...register("email")}
        />
        <Controller
          control={control}
          name="countryCode"
          render={({ field }) => (
            <PhoneField
              id="phoneNumber"
              label={t("register.phone")}
              countryCode={field.value}
              onCountryCodeChange={field.onChange}
              error={errors.phoneNumber?.message}
              {...register("phoneNumber")}
            />
          )}
        />
        <div className="form-grid-2">
          <div className="form-row">
            <label htmlFor="gender">{t("register.gender")}</label>
            <select id="gender" {...register("gender")}>
              <option value="0">{t("gender.male")}</option>
              <option value="1">{t("gender.female")}</option>
            </select>
          </div>
          <FormField
            id="dob"
            type="date"
            autoComplete="bday"
            min="1900-01-01"
            max={today()}
            label={t("register.dob")}
            error={errors.dob?.message}
            {...register("dob")}
          />
        </div>
        <FormField
          id="password"
          type="password"
          autoComplete="new-password"
          label={t("auth.password")}
          error={errors.password?.message}
          {...register("password")}
        />
        <FormField
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          label={t("register.confirmPassword")}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-lg btn-block">
          {isSubmitting ? t("register.submitting") : t("register.submit")}
        </button>

      </form>
    </>
  );
}
