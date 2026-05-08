import { useState, useEffect } from 'react';
import { calculateDistance, calculateSpeed } from '../lib/utils';

export interface ISSPosition {
  latitude: number;
  longitude: number;
  timestamp: number;
  speed: number;
}

export interface Astronaut {
  name: string;
  craft: string;
}

export const useISSData = () => {
  const [positions, setPositions] = useState<ISSPosition[]>([]);
  const [people, setPeople] = useState<Astronaut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchISS = async () => {
    try {
      const response = await fetch('http://api.open-notify.org/iss-now.json');
      const data = await response.json();
      
      const newLat = parseFloat(data.iss_position.latitude);
      const newLng = parseFloat(data.iss_position.longitude);
      const newTimestamp = data.timestamp;
      
      let speed = 0;
      if (positions.length > 0) {
        const lastPos = positions[positions.length - 1];
        const distance = calculateDistance(lastPos.latitude, lastPos.longitude, newLat, newLng);
        const timeDiff = newTimestamp - lastPos.timestamp;
        speed = calculateSpeed(distance, timeDiff);
      }

      const newPos: ISSPosition = {
        latitude: newLat,
        longitude: newLng,
        timestamp: newTimestamp,
        speed: speed > 0 ? speed : (positions.length > 0 ? positions[positions.length-1].speed : 27600) // Default speed if calc fails
      };

      setPositions(prev => [...prev.slice(-29), newPos]);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch ISS data');
      console.error(err);
    }
  };

  const fetchPeople = async () => {
    try {
      const response = await fetch('http://api.open-notify.org/astros.json');
      const data = await response.json();
      setPeople(data.people);
    } catch (err) {
      console.error('Failed to fetch people in space', err);
    }
  };

  useEffect(() => {
    fetchISS();
    fetchPeople();
    const interval = setInterval(fetchISS, 15000);
    return () => clearInterval(interval);
  }, []);

  return { positions, currentPos: positions[positions.length - 1], people, loading, error, refresh: fetchISS };
};
