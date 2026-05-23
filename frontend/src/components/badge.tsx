import * as React from 'react';
import { cn } from "./utils";
import { badgeVariants } from "./badgeVariant";
import { Slot } from '@radix-ui/react-slot';
function Badge({
  className,
  badgeVariant,
  asChild = false, // Cho phép sử dụng component Badge như một wrapper cho các component khác
  ...props
}: React.ComponentProps<"span"> & { badgeVariant?: keyof typeof badgeVariants; asChild?: boolean }) { 
    const Comp = asChild ? Slot : "span"; // Nếu asChild là true, sử dụng React.Fragment để không tạo thêm phần tử DOM, ngược lại sử dụng thẻ span
  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant: badgeVariant }), className)}
      {...props}
    />
  );
}

export { Badge};