import { SignUp } from "@clerk/nextjs";
import NativeAuthWarningWrapper from "@/components/NativeAuthWarningWrapper";

export default function SignUpPage() {
  return (
    <NativeAuthWarningWrapper>
      <div className="min-h-screen bg-[#FFFDF5] bg-grid flex items-center justify-center p-4">
        <SignUp />
      </div>
    </NativeAuthWarningWrapper>
  );
}
