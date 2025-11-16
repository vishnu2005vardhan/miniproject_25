export interface Place {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating?: number;
  distance?: string;
}

export interface PlacesData {
  malls: Place[];
  hotels: Place[];
  colleges: Place[];
  airports: Place[];
  temples: Place[];
}

export const placesData: PlacesData = {
  malls: [
    {
      id: "mall-1",
      name: "Phoenix Marketcity",
      address: "Whitefield, Bengaluru",
      lat: 12.9698,
      lng: 77.7500,
      rating: 4.2,
      distance: "2.3 km"
    },
    {
      id: "mall-2",
      name: "Orion Mall",
      address: "Rajajinagar, Bengaluru",
      lat: 12.9889,
      lng: 77.5542,
      rating: 4.1,
      distance: "4.1 km"
    },
    {
      id: "mall-3",
      name: "Lulu Mall",
      address: "Rajajinagar, Bengaluru",
      lat: 12.9889,
      lng: 77.5542,
      rating: 4.3,
      distance: "6.2 km"
    },
    {
      id: "mall-4",
      name: "Forum Mall",
      address: "Koramangala, Bengaluru",
      lat: 12.9352,
      lng: 77.6113,
      rating: 4.0,
      distance: "3.8 km"
    },
    {
      id: "mall-5",
      name: "VR Bengaluru",
      address: "Whitefield, Bengaluru",
      lat: 12.9698,
      lng: 77.7500,
      rating: 4.4,
      distance: "5.5 km"
    },
    {
      id: "mall-6",
      name: "Garuda Mall",
      address: "Magrath Road, Bengaluru",
      lat: 12.9719,
      lng: 77.6101,
      rating: 4.1,
      distance: "7.2 km"
    },
    {
      id: "mall-7",
      name: "Mantri Square",
      address: "Malleshwaram, Bengaluru",
      lat: 13.0119,
      lng: 77.5550,
      rating: 4.3,
      distance: "8.1 km"
    }
  ],
  hotels: [
    {
      id: "hotel-1",
      name: "The Leela Palace",
      address: "23, Old Airport Road, Bengaluru",
      lat: 12.9606,
      lng: 77.6484,
      rating: 4.6,
      distance: "8.2 km"
    },
    {
      id: "hotel-2",
      name: "Taj MG Road",
      address: "41/3, MG Road, Bengaluru",
      lat: 12.9719,
      lng: 77.6101,
      rating: 4.5,
      distance: "2.9 km"
    },
    {
      id: "hotel-3",
      name: "JW Marriott",
      address: "24/1, Vittal Mallya Road, Bengaluru",
      lat: 12.9719,
      lng: 77.6101,
      rating: 4.7,
      distance: "9.1 km"
    },
    {
      id: "hotel-4",
      name: "The Oberoi Bengaluru",
      address: "37-39, Mahatma Gandhi Road, Bengaluru",
      lat: 12.9719,
      lng: 77.6101,
      rating: 4.3,
      distance: "4.7 km"
    },
    {
      id: "hotel-5",
      name: "ITC Gardenia",
      address: "1, Residency Road, Bengaluru",
      lat: 12.9719,
      lng: 77.6101,
      rating: 4.4,
      distance: "3.2 km"
    },
    {
      id: "hotel-6",
      name: "Sheraton Grand",
      address: "1, Brigade Gateway, Bengaluru",
      lat: 12.9719,
      lng: 77.6101,
      rating: 4.5,
      distance: "5.8 km"
    },
    {
      id: "hotel-7",
      name: "Conrad Bengaluru",
      address: "25/3, Kensington Road, Bengaluru",
      lat: 12.9719,
      lng: 77.6101,
      rating: 4.6,
      distance: "6.5 km"
    }
  ],
  colleges: [
    {
      id: "college-1",
      name: "Christ University",
      address: "Hosur Road, Bengaluru",
      lat: 12.9352,
      lng: 77.6050,
      rating: 4.5,
      distance: "8.2 km"
    },
    {
      id: "college-2",
      name: "RV College of Engineering",
      address: "Mysore Road, Bengaluru",
      lat: 12.9237,
      lng: 77.4980,
      rating: 4.6,
      distance: "12.1 km"
    },
    {
      id: "college-3",
      name: "PES University",
      address: "Ring Road, Bengaluru",
      lat: 12.9352,
      lng: 77.6050,
      rating: 4.4,
      distance: "9.5 km"
    },
    {
      id: "college-4",
      name: "MS Ramaiah Institute of Technology",
      address: "MSR Nagar, Bengaluru",
      lat: 12.9229,
      lng: 77.5021,
      rating: 4.3,
      distance: "11.8 km"
    },
    {
      id: "college-5",
      name: "BMS College of Engineering",
      address: "Bull Temple Road, Bengaluru",
      lat: 12.9417,
      lng: 77.5667,
      rating: 4.5,
      distance: "6.2 km"
    },
    {
      id: "college-6",
      name: "Jain University",
      address: "Jayanagar, Bengaluru",
      lat: 12.9299,
      lng: 77.5833,
      rating: 4.2,
      distance: "7.9 km"
    },
    {
      id: "college-7",
      name: "St. Joseph's College",
      address: "Lalbagh Road, Bengaluru",
      lat: 12.9489,
      lng: 77.5733,
      rating: 4.4,
      distance: "5.1 km"
    }
  ],
  airports: [
    {
      id: "airport-1",
      name: "Kempegowda International Airport (BLR)",
      address: "Devanhalli, Bengaluru",
      lat: 13.1989,
      lng: 77.7068,
      rating: 4.5,
      distance: "35.2 km"
    },
    {
      id: "airport-2",
      name: "HAL Airport",
      address: "Varthur, Bengaluru",
      lat: 12.9499,
      lng: 77.6681,
      rating: 4.2,
      distance: "12.3 km"
    },
    {
      id: "airport-3",
      name: "Jakkur Aerodrome",
      address: "Jakkur, Bengaluru",
      lat: 13.0785,
      lng: 77.5906,
      rating: 4.0,
      distance: "18.7 km"
    }
  ],
  temples: [
    {
      id: "temple-1",
      name: "ISKCON Temple Rajajinagar",
      address: "Rajajinagar, Bengaluru",
      lat: 12.9889,
      lng: 77.5542,
      rating: 4.5,
      distance: "4.1 km"
    },
    {
      id: "temple-2",
      name: "Bull Temple Basavanagudi",
      address: "Basavanagudi, Bengaluru",
      lat: 12.9417,
      lng: 77.5667,
      rating: 4.3,
      distance: "6.2 km"
    },
    {
      id: "temple-3",
      name: "Gavi Gangadhareshwara Temple Gavipuram",
      address: "Gavipuram, Bengaluru",
      lat: 12.9489,
      lng: 77.5733,
      rating: 4.4,
      distance: "5.1 km"
    },
    {
      id: "temple-4",
      name: "Banashankari Temple Banashankari",
      address: "Banashankari, Bengaluru",
      lat: 12.9199,
      lng: 77.5667,
      rating: 4.2,
      distance: "7.9 km"
    },
    {
      id: "temple-5",
      name: "Chokkanathaswamy Temple Domlur",
      address: "Domlur, Bengaluru",
      lat: 12.9606,
      lng: 77.6484,
      rating: 4.1,
      distance: "8.2 km"
    },
    {
      id: "temple-6",
      name: "Shivoham Shiva Temple Old Airport Road",
      address: "Old Airport Road, Bengaluru",
      lat: 12.9606,
      lng: 77.6484,
      rating: 4.6,
      distance: "9.1 km"
    },
    {
      id: "temple-7",
      name: "Kadu Malleshwara Temple Malleshwaram",
      address: "Malleshwaram, Bengaluru",
      lat: 13.0119,
      lng: 77.5550,
      rating: 4.4,
      distance: "8.1 km"
    },
    {
      id: "temple-8",
      name: "Sri Banashankari Amma Temple Kanakapura Road",
      address: "Kanakapura Road, Bengaluru",
      lat: 12.9199,
      lng: 77.5667,
      rating: 4.5,
      distance: "12.1 km"
    },
    {
      id: "temple-9",
      name: "Ghati Subramanya Temple",
      address: "Ghati Subramanya, Bengaluru Rural",
      lat: 13.2833,
      lng: 77.5167,
      rating: 4.3,
      distance: "35.2 km"
    },
    {
      id: "temple-10",
      name: "Bhoga Nandeeshwara Temple Nandi Hills",
      address: "Nandi Hills, Bengaluru Rural",
      lat: 13.3667,
      lng: 77.6833,
      rating: 4.2,
      distance: "60.5 km"
    },
    {
      id: "temple-11",
      name: "Shivagange Temple",
      address: "Shivagange, Bengaluru Rural",
      lat: 13.2833,
      lng: 77.5167,
      rating: 4.4,
      distance: "55.8 km"
    }
  ]
};
