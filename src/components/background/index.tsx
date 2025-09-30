import React from "react";

const Background: React.FC = () => {
  return (
    <div className="fixed top-0 left-0 z-[1] w-full h-screen bg-black">
      {/* Background Circle 1 */}
      <div className="absolute w-[100px] h-[100px] right-[1%] top-[8%] bg-white blur-[50px]" />

      {/* Background Circle 2 */}
      <div className="absolute w-[46px] h-[46px] right-[45%] top-[25%] bg-white blur-[50px]" />

      {/* Background Circle 3 */}
      <div className="absolute w-[67px] h-[67px] left-[1%] bottom-[15%] bg-white blur-[50px]" />

      {/* Background Top */}
      <div className="absolute w-full object-contain left-0 top-0">
        {/* Desktop Background */}
        <div className="relative w-screen h-screen opacity-80 hidden md:block" />

        {/* Mobile Background */}
        <div className="relative w-screen h-screen opacity-10 block md:hidden" />

        {/* Background Mask */}
        <div className="absolute w-full h-full left-0 top-0 opacity-10 bg-gradient-to-b from-white via-transparent to-white" />
      </div>
    </div>
  )
};

export default Background;
