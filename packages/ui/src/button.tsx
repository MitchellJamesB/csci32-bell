'use client'

import { ReactNode } from 'react'
import { getSizeStyles, Size } from './size'
import { getVariantBackgroundStyles, getVariantOutlineStyles, Variant } from './variant'
import { getCommonStyles } from './tokens'

interface ButtonProps {
  children: ReactNode
  className?: string
  href?: string
  onClick?: () => void
  size?: Size
  variant?: Variant
  type?: 'button' | 'submit' | 'reset'
}

export const Button = ({
  children,
  className,
  href,
  onClick,
  size = Size.MEDIUM,
  variant = Variant.PRIMARY,
  type,
}: ButtonProps) => {
  const sizeCssClasses = getSizeStyles(size)

  const variantBackgroundCssClasses = getVariantBackgroundStyles(variant)

  const variantOutlineCssClasses = getVariantOutlineStyles(variant)

  const commonCssClasses = getCommonStyles()

  const completedCssClasses = `${sizeCssClasses} ${variantBackgroundCssClasses} ${variantOutlineCssClasses} ${commonCssClasses} text-white ${className}`

  return href ? (
    <a href={href} className={completedCssClasses}>
      {children}
    </a>
  ) : (
    <button className={completedCssClasses} onClick={onClick} type={type}>
      {children}
    </button>
  )
}
