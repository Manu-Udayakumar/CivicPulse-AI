import { Complaint, ComplaintCategory, ComplaintSeverity, ComplaintStatus, User, UserRole, Department, HotspotPrediction } from '../types';

export const CITY_CENTER = { lat: 12.9716, lng: 77.5946 }; // Smart City Grid Center

export const mockUsers: User[] = [
  {
    id: 'citizen-1',
    name: 'Aarav Sharma',
    email: 'citizen@civicpulse.ai',
    role: UserRole.CITIZEN,
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    civicPoints: 450,
    impactScore: 88,
    communityRank: 12,
    badges: ['Reporter', 'Community Hero', 'Eco Guardian']
  },
  {
    id: 'officer-1',
    name: 'Officer Rajesh Kumar',
    email: 'officer@civicpulse.ai',
    role: UserRole.OFFICER,
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150',
    civicPoints: 0,
    impactScore: 95,
    communityRank: 0,
    badges: ['First Responder', 'Punctual Fixer']
  },
  {
    id: 'admin-1',
    name: 'Director Neha Patel',
    email: 'admin@civicpulse.ai',
    role: UserRole.DEPT_ADMIN,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    civicPoints: 0,
    impactScore: 99,
    communityRank: 0,
    badges: ['City Architect', 'Optimization Master']
  },
  {
    id: 'super-1',
    name: 'Commissioner Sanjay Mehta',
    email: 'superadmin@civicpulse.ai',
    role: UserRole.SUPER_ADMIN,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    civicPoints: 0,
    impactScore: 100,
    communityRank: 0,
    badges: ['Smart City Commander']
  }
];

export const mockDepartments: Department[] = [
  {
    id: 'dept-roads',
    name: 'Roads & Infrastructure',
    head: 'Neha Patel',
    budgetAllocated: 5000000,
    budgetSpent: 3100000,
    activeOfficersCount: 18,
    resolvedCount: 342,
    totalCount: 395,
    zone: 'Zone Alpha'
  },
  {
    id: 'dept-waste',
    name: 'Sanitation & Waste Management',
    head: 'Amit Varma',
    budgetAllocated: 3200000,
    budgetSpent: 2400000,
    activeOfficersCount: 22,
    resolvedCount: 512,
    totalCount: 540,
    zone: 'Zone Beta'
  },
  {
    id: 'dept-water',
    name: 'Water Supply & Sewage',
    head: 'Siddharth Rao',
    budgetAllocated: 4000000,
    budgetSpent: 1800000,
    activeOfficersCount: 12,
    resolvedCount: 215,
    totalCount: 240,
    zone: 'Zone Gamma'
  },
  {
    id: 'dept-power',
    name: 'Electricity & Public Lighting',
    head: 'Komal Joshi',
    budgetAllocated: 1500000,
    budgetSpent: 980000,
    activeOfficersCount: 8,
    resolvedCount: 189,
    totalCount: 198,
    zone: 'Zone Delta'
  }
];

export const mockPredictions: HotspotPrediction[] = [
  {
    id: 'pred-1',
    area: 'Indiranagar Main St',
    riskScore: 84,
    riskType: 'Pothole Surge',
    predictedTimeframe: 'Next 10-14 Days',
    confidence: 91,
    resourceSuggestion: 'Pre-deploy cold asphalt mix repair crews. Reinforce paving sub-layers.',
    coordinates: { lat: 12.9716 + 0.004, lng: 77.5946 + 0.002 }
  },
  {
    id: 'pred-2',
    area: 'Commercial Street Market Gate',
    riskScore: 92,
    riskType: 'Waste Accumulation',
    predictedTimeframe: 'Upcoming Weekend (Festival season)',
    confidence: 95,
    resourceSuggestion: 'Dispatch extra waste bin units. Increase dump truck clearance from 1x to 3x daily.',
    coordinates: { lat: 12.9716 - 0.003, lng: 77.5946 + 0.005 }
  },
  {
    id: 'pred-3',
    area: 'Halasuru Metro Base',
    riskScore: 78,
    riskType: 'Drainage Overload',
    predictedTimeframe: 'Monsoon Spike (July 2-5)',
    confidence: 83,
    resourceSuggestion: 'Initiate immediate desilting in sub-drains. Install debris mesh barriers.',
    coordinates: { lat: 12.9716 + 0.001, lng: 77.5946 - 0.004 }
  },
  {
    id: 'pred-4',
    area: 'Brigade Road Junction',
    riskScore: 65,
    riskType: 'Flood Risk',
    predictedTimeframe: 'During heavy rainfall forecasts',
    confidence: 76,
    resourceSuggestion: 'Optimize storm drain routing valves. Place portable emergency water evacuator pumps.',
    coordinates: { lat: 12.9716 - 0.005, lng: 77.5946 - 0.001 }
  }
];

export const initialComplaints: Complaint[] = [
  {
    id: 'complaint-1',
    title: 'Severe Road Trench and Potholes',
    description: 'A deep pothole has developed right on the fast lane. Multiple cars had to swerve suddenly, causing high collision risks near the signal.',
    category: ComplaintCategory.POTHOLE,
    severity: ComplaintSeverity.CRITICAL,
    priorityScore: 92,
    priority: 'Critical',
    status: ComplaintStatus.PENDING,
    anonymous: false,
    latitude: 12.9716 + 0.0012,
    longitude: 77.5946 - 0.0018,
    image: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=600',
    upvotes: 42,
    upvotedBy: ['citizen-2', 'citizen-3'],
    citizensAffected: 154,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hrs ago
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    authorId: 'citizen-2',
    authorName: 'Vikram Seth',
    comments: [
      {
        id: 'comm-1',
        authorName: 'Priyal Das',
        authorRole: UserRole.CITIZEN,
        text: 'Agreed! I almost crashed my scooter here this morning.',
        createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
      }
    ],
    timeline: [
      {
        status: ComplaintStatus.PENDING,
        title: 'Issue Lodged',
        description: 'Citizen logged issue. Intelligent severity mapping calculated priority score of 92.',
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString()
      }
    ],
    aiAnalysis: {
      detectedCategory: 'Pothole',
      estimatedSeverity: ComplaintSeverity.CRITICAL,
      urgencyScore: 88,
      title: 'Severe Road Trench and Potholes',
      description: 'Major road erosion presenting active safety hazard to fast moving lanes.',
      responsibleDepartment: 'Roads & Infrastructure',
      duplicateProbability: 4,
      isFakeProbability: 1,
      confidence: 96
    },
    carbonSavedKg: 12.5
  },
  {
    id: 'complaint-2',
    title: 'Overflowing Sewage near Community Center',
    description: 'Water has been bubbling up from the sewage manhole and creating a foul pool blocking pedestrian pathways.',
    category: ComplaintCategory.SEWAGE,
    severity: ComplaintSeverity.HIGH,
    priorityScore: 85,
    priority: 'High',
    status: ComplaintStatus.ASSIGNED,
    assignedTo: 'Officer Rajesh Kumar',
    anonymous: false,
    latitude: 12.9716 - 0.0024,
    longitude: 77.5946 + 0.0031,
    image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=600',
    upvotes: 28,
    upvotedBy: ['citizen-1'],
    citizensAffected: 95,
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(), // 18 hrs ago
    updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    authorId: 'citizen-1',
    authorName: 'Aarav Sharma',
    comments: [],
    timeline: [
      {
        status: ComplaintStatus.PENDING,
        title: 'Issue Lodged',
        description: 'Citizen logged sewage overflow complaint.',
        timestamp: new Date(Date.now() - 3600000 * 18).toISOString()
      },
      {
        status: ComplaintStatus.ASSIGNED,
        title: 'Officer Dispatched',
        description: 'Officer Rajesh Kumar has been assigned to investigate and rectify the issue.',
        timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
        updatedBy: 'Neha Patel (Admin)'
      }
    ],
    aiAnalysis: {
      detectedCategory: 'Sewage',
      estimatedSeverity: ComplaintSeverity.HIGH,
      urgencyScore: 81,
      title: 'Overflowing Sewage near Community Center',
      description: 'Manhole leakage and ped-path pollution.',
      responsibleDepartment: 'Water Supply & Sewage',
      duplicateProbability: 12,
      isFakeProbability: 3,
      confidence: 91
    },
    carbonSavedKg: 8.0
  },
  {
    id: 'complaint-3',
    title: 'Illegal Garbage Dump Accumulation',
    description: 'Massive dumping of household trash on empty lot. Dogs and stray animals are scattering the waste over the road.',
    category: ComplaintCategory.GARBAGE,
    severity: ComplaintSeverity.MEDIUM,
    priorityScore: 68,
    priority: 'Medium',
    status: ComplaintStatus.WORKING,
    assignedTo: 'Officer Rajesh Kumar',
    anonymous: true,
    latitude: 12.9716 + 0.0035,
    longitude: 77.5946 - 0.0042,
    image: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=600',
    upvotes: 67,
    upvotedBy: ['citizen-1', 'citizen-3', 'citizen-4'],
    citizensAffected: 234,
    createdAt: new Date(Date.now() - 3600000 * 36).toISOString(), // 36 hrs ago
    updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    authorId: 'anonymous-uid',
    authorName: 'Anonymous Citizen',
    comments: [
      {
        id: 'comm-2',
        authorName: 'Rohan Gupta',
        authorRole: UserRole.CITIZEN,
        text: 'This has been rotting for three days now. Strong toxic smell in the evenings.',
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
      }
    ],
    timeline: [
      {
        status: ComplaintStatus.PENDING,
        title: 'Issue Lodged',
        description: 'Anonymous report submitted.',
        timestamp: new Date(Date.now() - 3600000 * 36).toISOString()
      },
      {
        status: ComplaintStatus.ASSIGNED,
        title: 'Assigned to Ward 4 sanitation team',
        description: 'Sanitation supervisor assigned.',
        timestamp: new Date(Date.now() - 3600000 * 28).toISOString()
      },
      {
        status: ComplaintStatus.WORKING,
        title: 'Work In Progress',
        description: 'Garbage dump truck clearance and site cleanup operations have commenced.',
        timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
        updatedBy: 'Officer Rajesh Kumar'
      }
    ],
    aiAnalysis: {
      detectedCategory: 'Garbage',
      estimatedSeverity: ComplaintSeverity.MEDIUM,
      urgencyScore: 60,
      title: 'Illegal Trash Heap',
      description: 'Solid waste accumulation on public lot.',
      responsibleDepartment: 'Sanitation & Waste Management',
      duplicateProbability: 8,
      isFakeProbability: 2,
      confidence: 89
    },
    carbonSavedKg: 15.0
  },
  {
    id: 'complaint-4',
    title: 'Broken Streetlight Complex Main Junction',
    description: 'Two consecutive high-mast streetlights have gone dark. Entire crossroads are pitch black at night.',
    category: ComplaintCategory.BROKEN_LIGHT,
    severity: ComplaintSeverity.HIGH,
    priorityScore: 74,
    priority: 'High',
    status: ComplaintStatus.RESOLVED,
    assignedTo: 'Officer Rajesh Kumar',
    anonymous: false,
    latitude: 12.9716 - 0.0035,
    longitude: 77.5946 - 0.0028,
    image: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=600',
    upvotes: 12,
    upvotedBy: [],
    citizensAffected: 45,
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString(), // 3 days ago
    updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    authorId: 'citizen-3',
    authorName: 'Sneha Rao',
    comments: [],
    timeline: [
      {
        status: ComplaintStatus.PENDING,
        title: 'Issue Lodged',
        description: 'Citizen SN3 reported broken lighting.',
        timestamp: new Date(Date.now() - 3600000 * 72).toISOString()
      },
      {
        status: ComplaintStatus.ASSIGNED,
        title: 'Assigned to Electrical Department',
        description: 'Assigned to Electrical maintenance unit.',
        timestamp: new Date(Date.now() - 3600000 * 60).toISOString()
      },
      {
        status: ComplaintStatus.WORKING,
        title: 'Technicians on Site',
        description: 'Light bulbs and ballast replacement initiated.',
        timestamp: new Date(Date.now() - 3600000 * 48).toISOString()
      },
      {
        status: ComplaintStatus.RESOLVED,
        title: 'Resolved & Lighted',
        description: 'High-mast LED bulbs replaced. System operational. Verified by automatic diagnostic relay.',
        timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
        updatedBy: 'Officer Rajesh Kumar'
      }
    ],
    aiAnalysis: {
      detectedCategory: 'Broken Streetlight',
      estimatedSeverity: ComplaintSeverity.HIGH,
      urgencyScore: 70,
      title: 'High-mast Streetlight Defect',
      description: 'Inactive street illuminating fixture.',
      responsibleDepartment: 'Electricity & Public Lighting',
      duplicateProbability: 5,
      isFakeProbability: 1,
      confidence: 94
    },
    carbonSavedKg: 4.5
  }
];
