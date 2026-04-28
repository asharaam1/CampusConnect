import { useEffect, useState } from "react";
import * as Network from "expo-network";

export function useNetworkStatus() {
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    let active = true;

    const updateStatus = (state: Network.NetworkState) => {
      if (!active) return;
      setIsConnected(Boolean(state.isConnected));
    };

    const initialize = async () => {
      try {
        const state = await Network.getNetworkStateAsync();
        updateStatus(state);
      } catch {
        setIsConnected(true);
      }
    };

    initialize();
    const subscription = Network.addNetworkStateListener(updateStatus);

    return () => {
      active = false;
      subscription?.remove?.();
    };
  }, []);

  return isConnected;
}
