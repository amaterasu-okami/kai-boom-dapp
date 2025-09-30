import { useState } from "react";
import type { ChainNamespace } from '@reown/appkit-common';

export default () => {
  const [connectAddress, setConnectAddress] = useState<string | null>(null);
  const [bindAddress, setBindAddress] = useState<string | null>(null);

  const [chainNamespace, setChainNamespace] = useState<ChainNamespace | null>(null);

  const [nonce, setNonce] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [signature, setSignature] = useState<string | null>(null);

  return {
    connectAddress,
    setConnectAddress,
    bindAddress,
    setBindAddress,

    chainNamespace,
    setChainNamespace,

    signature,
    setSignature,
    nonce,
    setNonce,
    message,
    setMessage,

  };
};