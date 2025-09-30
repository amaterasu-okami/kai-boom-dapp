import Loading from "@/components/loading";
import React, { useEffect } from "react";

export const LoadingProvider = ({
  children,
  isLoaded,
  callback,
}: {
  children: React.ReactNode;
  isLoaded: boolean;
  callback?: () => void;
}) => {
  useEffect(() => {
    if (isLoaded && callback) {
      callback();
    }
  }, [callback]);

  return (
    <LoadingContext.Provider value={{}}>
      {!isLoaded && <Loading />}
      {children}
    </LoadingContext.Provider>
  );
};

export const LoadingContext = React.createContext({});

export const useLoading = () => {
  return React.useContext(LoadingContext);
};
