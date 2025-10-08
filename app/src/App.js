import React, { useState, useMemo, useCallback, useEffect } from 'react';

// --- Constants ---
const AVATAR_COLORS = [
  'bg-indigo-500', 'bg-red-500', 'bg-green-500', 
  'bg-yellow-500', 'bg-purple-500', 'bg-pink-500',
  'bg-teal-500', 'bg-orange-500'
];

// --- Mock Data ---

const mockServers = [
  { id: 's1', name: 'Dev Central', icon: '💻' },
  { id: 's2', name: 'Design Hub', icon: '🎨' },
  { id: 's3', name: 'Gaming World', icon: '🎮' },
  { id: 's4', name: 'Music Corner', 'icon': '🎶' },
];

const mockChannels = {}; 

const initialMockUsers = [];

const mockMessages = [];

// --- Utility Components (Inline SVGs for Icons) ---

const UserIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const HashIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" x2="20" y1="9" y2="9" /><line x1="4" x2="20" y1="15" y2="15" /><line x1="10" x2="8" y1="3" y2="21" /><line x1="16" x2="14" y1="3" y2="21" />
  </svg>
);

const GearIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1.51-1V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

// --- Reusable Avatar Component ---
const Avatar = ({ name, color, url, size = 'w-10 h-10', status, showStatus = true }) => {
  const initials = name[0] || '?';
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'dnd': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className={`relative ${size}`}>
      {url ? (
        <img 
            src={url} 
            alt={`${name}'s avatar`} 
            className="w-full h-full rounded-full object-cover border-2 border-gray-700" 
        />
      ) : (
        <div className={`w-full h-full ${color} rounded-full flex items-center justify-center text-sm font-bold text-white uppercase`}>
            {initials}
        </div>
      )}
      
      {showStatus && status && (
        <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-gray-800 ${getStatusColor(status)}`} title={status} />
      )}
    </div>
  );
};

// --- Settings Modal Component (Unchanged in logic) ---

const SettingsModal = ({ isVisible, onClose, userName, userStatus, userPfpColor, userPfpUrl, setUserName, setUserStatus, setUserPfpColor, setUserPfpUrl, handleSignOut }) => {
  const [tempName, setTempName] = useState(userName);
  const [tempStatus, setTempStatus] = useState(userStatus);
  const [tempPfpColor, setTempPfpColor] = useState(userPfpColor);
  const [tempPfpUrl, setTempPfpUrl] = useState(userPfpUrl);

  if (!isVisible) return null;

  const handleSave = () => {
    setUserName(tempName);
    setUserStatus(tempStatus);
    setUserPfpColor(tempPfpColor);
    setUserPfpUrl(tempPfpUrl);
    onClose();
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            setTempPfpUrl(e.target.result);
        };
        reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
      setTempPfpUrl(null);
      setTempPfpColor('bg-indigo-500'); 
  };
  
  const fileInputClass = `block w-full text-sm text-gray-400
                          file:mr-4 file:py-2 file:px-4
                          file:rounded-full file:border-0
                          file:text-sm file:font-semibold
                          file:bg-indigo-600 file:text-white
                          hover:file:bg-indigo-700 cursor-pointer`;


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg p-6 bg-gray-800 rounded-xl shadow-2xl transition-all transform duration-300" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-6 text-3xl font-extrabold text-white border-b border-gray-700 pb-3">
          User Settings
        </h2>
        
        <div className="flex items-center p-4 mb-6 bg-gray-700 rounded-lg">
          <Avatar 
            name={tempName} 
            color={tempPfpColor} 
            url={tempPfpUrl} 
            size="w-16 h-16" 
            status={tempStatus}
          />
          <div className="ml-4">
            <p className="text-xl font-semibold text-white">{tempName}</p>
            <p className={`text-sm font-medium capitalize text-gray-300`}>
              Status: <span className={`${tempStatus === 'online' ? 'bg-green-500' : tempStatus === 'away' ? 'bg-yellow-500' : 'bg-gray-500'} text-white px-2 py-0.5 rounded-full text-xs`}>{tempStatus}</span>
            </p>
          </div>
        </div>
        
        <div className="mb-6 space-y-4">
            <label className="block text-sm font-medium text-gray-300">Avatar Photo</label>
            <div className="flex space-x-3 items-center p-3 bg-gray-900 rounded-lg">
                <input
                    id="pfp-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className={fileInputClass}
                />
                {tempPfpUrl && (
                    <button
                        onClick={handleRemovePhoto}
                        className="flex-shrink-0 px-4 py-2 text-sm font-semibold text-red-400 bg-gray-700 rounded-full hover:bg-red-700 hover:text-white transition-colors"
                    >
                        Remove Photo
                    </button>
                )}
            </div>
            
            {!tempPfpUrl && (
                <div className='pt-4 border-t border-gray-700'>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Avatar Color (Fallback)</label>
                    <div className="flex flex-wrap gap-3 p-3 bg-gray-900 rounded-lg">
                        {AVATAR_COLORS.map(color => (
                            <button
                                key={color}
                                onClick={() => setTempPfpColor(color)}
                                title={color.replace('bg-', '')}
                                className={`w-10 h-10 rounded-full transition-all duration-200 focus:outline-none 
                                    ${color} ${tempPfpColor === color 
                                        ? 'border-4 border-white ring-2 ring-offset-2 ring-offset-gray-900 ring-indigo-400' 
                                        : 'border-2 border-gray-700 hover:border-white'}`
                                }
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">Display Name</label>
            <input
              id="name"
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              className="w-full p-3 text-white bg-gray-900 rounded-lg border border-gray-700 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Your new name"
            />
          </div>
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-300 mb-1">Status</label>
            <select
              id="status"
              value={tempStatus}
              onChange={(e) => setTempStatus(e.target.value)}
              className="w-full p-3 text-white bg-gray-900 rounded-lg border border-gray-700 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              <option value="online">Online</option>
              <option value="away">Away</option>
              <option value="dnd">Do Not Disturb</option>
              <option value="offline">Invisible</option>
            </select>
          </div>
        </div>

        <div className="flex justify-between space-x-3 mt-8">
          <button
            onClick={handleSignOut}
            className="px-5 py-2 text-sm font-semibold text-red-400 bg-gray-700 rounded-lg hover:bg-red-500 hover:text-white transition-colors"
          >
            Sign Out
          </button>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-5 py-2 text-sm font-semibold text-gray-300 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!tempName.trim()}
              className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-900 transition-colors"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


// --- FriendsAndChannelList Component (Middle Sidebar, Unchanged in logic) ---

const FriendsAndChannelList = ({ currentView, selectedServerId, channels, friends, incomingRequests, outgoingRequests, setSelectedChannelId, selectedChannelId, setSelectedFriendId, selectedFriendId, userName, userStatus, userPfpColor, userPfpUrl, openSettings, sendFriendRequest, acceptFriendRequest, rejectFriendRequest, userId }) => {

  const [friendNameInput, setFriendNameInput] = useState(''); 
  const [errorMessage, setErrorMessage] = useState('');

  const handleSendRequest = () => {
    const error = sendFriendRequest(friendNameInput); 
    if (error) {
      setErrorMessage(error);
      setTimeout(() => setErrorMessage(''), 3000); 
    } else {
      setFriendNameInput(''); 
      setErrorMessage('');
    }
  };

  const ViewTitle = () => (
    <div className="p-4 border-b border-gray-700 shadow-md">
      <h2 className="text-xl font-bold text-white">
        {currentView === 'friends' ? 'Direct Messages' : mockServers.find(s => s.id === selectedServerId)?.name || 'Channels'}
      </h2>
    </div>
  );

  const ChannelItem = ({ channel }) => {
    const isSelected = selectedChannelId === channel.id;
    const Icon = channel.type === 'text' ? HashIcon : null; 

    return (
      <button
        onClick={() => {
          setSelectedChannelId(channel.id);
          setSelectedFriendId(null);
        }}
        className={`flex items-center w-full px-2 py-1.5 rounded-md transition-colors 
          ${isSelected ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-700 hover:text-gray-100'}`}
      >
        <Icon className="mr-2" />
        <span className="truncate">{channel.name}</span>
      </button>
    );
  };

  const FriendItem = ({ friend }) => {
    const isSelected = selectedFriendId === friend.id;

    return (
      <button
        onClick={() => {
          setSelectedFriendId(friend.id);
          setSelectedChannelId(null);
        }}
        className={`flex items-center w-full px-2 py-1.5 rounded-md transition-colors 
          ${isSelected ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-gray-100'}`}
      >
        <div className="mr-3">
          <Avatar 
            name={friend.name} 
            color={friend.pfpColor || 'bg-gray-500'} 
            url={friend.pfpUrl} 
            size='w-6 h-6' 
            status={friend.status} 
            showStatus={true} 
          />
        </div>
        <span className="truncate">{friend.name}</span>
      </button>
    );
  };

  const RequestItem = ({ request, type }) => {
    const target = type === 'incoming' ? request.senderName : request.receiverName;

    return (
      <div className="flex items-center justify-between w-full px-2 py-1.5 text-sm text-gray-300">
        <span className="truncate">{target}</span>
        {type === 'incoming' ? (
          <div className="flex space-x-1">
            <button
              onClick={() => acceptFriendRequest(request.id, request.senderId, request.senderName)}
              className="px-2 py-0.5 text-xs font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors"
            >
              Accept
            </button>
            <button
              onClick={() => rejectFriendRequest(request.id)}
              className="px-2 py-0.5 text-xs font-semibold text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500 transition-colors"
            >
              Reject
            </button>
          </div>
        ) : (
          <span className="text-xs text-gray-500">Pending</span>
        )}
      </div>
    );
  };

  const hasChannels = channels[selectedServerId] && (channels[selectedServerId].length > 0);

  return (
    <div className="flex-shrink-0 w-64 bg-gray-800 flex flex-col">
      <ViewTitle />

      <div className="flex-grow p-3 space-y-4 overflow-y-auto">
        {currentView === 'friends' ? (
          <div className="space-y-4">
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase text-gray-400">Add Friend (by Username)</h3>
              <div className="flex flex-col space-y-1">
                <div className="flex space-x-1">
                  <input
                    type="text"
                    value={friendNameInput}
                    onChange={(e) => setFriendNameInput(e.target.value)}
                    placeholder="Enter Username (e.g. Devin)"
                    className="flex-grow p-1.5 text-sm text-white bg-gray-900 rounded-md border border-gray-700 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  <button
                    onClick={handleSendRequest}
                    disabled={!friendNameInput.trim()}
                    className="px-3 py-1.5 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-700 transition-colors"
                  >
                    Send
                  </button>
                </div>
                {errorMessage && (
                  <p className="text-xs text-red-400">{errorMessage}</p>
                )}
              </div>
            </div>

            {incomingRequests.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase text-gray-400">Incoming Requests ({incomingRequests.length})</h3>
                <div className="space-y-1">
                  {incomingRequests.map(req => (
                    <RequestItem key={req.id} request={req} type="incoming" />
                  ))}
                </div>
              </div>
            )}
            
            {outgoingRequests.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase text-gray-400">Outgoing Requests ({outgoingRequests.length})</h3>
                <div className="space-y-1">
                  {outgoingRequests.map(req => (
                    <RequestItem key={req.id} request={req} type="outgoing" />
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase text-gray-400">Friends ({friends.length})</h3>
              <div className="space-y-1">
                {friends.length > 0 ? (
                  friends.map(friend => <FriendItem key={friend.id} friend={friend} />)
                ) : (
                  <p className="text-sm text-gray-500">No friends yet. Send a request!</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div>
            {hasChannels ? (
              <>
                <h3 className="mb-2 text-xs font-semibold uppercase text-gray-400">Text Channels</h3>
                <div className="space-y-1">
                  {channels[selectedServerId]?.filter(c => c.type === 'text').map(channel => (
                    <ChannelItem key={channel.id} channel={channel} />
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-500 p-2">No channels available in this server.</p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between p-3 bg-gray-900">
        <div className="flex items-center">
          <div className="relative w-8 h-8 mr-2">
            <Avatar 
                name={userName} 
                color={userPfpColor} 
                url={userPfpUrl} 
                size="w-8 h-8" 
                status={userStatus} 
                showStatus={true} 
            />
          </div>

          <div>
            <p className="text-sm font-semibold text-white truncate max-w-[80px]">{userName}</p>
            <p className={`text-xs capitalize ${userStatus === 'online' ? 'text-green-400' : 'text-gray-400'}`}>{userStatus}</p>
          </div>
        </div>
        
        <button
          onClick={openSettings}
          title="User Settings"
          className="p-1.5 text-gray-400 rounded-full hover:bg-gray-700 hover:text-white transition-colors"
        >
          <GearIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

// --- ChatArea Component (Main Content, Unchanged in logic) ---

const ChatArea = ({ messages, selectedChannelId, selectedFriendId, currentView, selectedServerId, friends, userPfpColor, userPfpUrl }) => {

  const headerContent = useMemo(() => {
    if (currentView === 'friends') {
      const friend = friends.find(f => f.id === selectedFriendId);
      return friend ? friend.name : 'Direct Messages';
    } else {
      const serverName = mockServers.find(s => s.id === selectedServerId)?.name;
      return serverName || 'Select a Server/DM';
    }
  }, [currentView, selectedFriendId, selectedServerId, friends]);

  const MessageBubble = ({ message }) => {
    const color = message.user === 'You' ? userPfpColor : message.pfpColor || 'bg-gray-600';
    const url = message.user === 'You' ? userPfpUrl : message.pfpUrl || null;

    return (
      <div className="flex px-4 py-1.5 group hover:bg-gray-800 transition-colors">
        <div className="w-10 h-10 mt-1 mr-4">
          <Avatar 
              name={message.user} 
              color={color} 
              url={url} 
              size="w-10 h-10" 
              showStatus={false} 
          />
        </div>
        <div className="flex-1">
          <div className="flex items-baseline">
            <span className={`font-bold ${message.user === 'You' ? 'text-indigo-400' : 'text-white'}`}>{message.user}</span>
            <span className="ml-2 text-xs text-gray-500">{message.timestamp}</span>
          </div>
          <p className="text-gray-300">{message.content}</p>
        </div>
      </div>
    );
  };
  
  const isChatOpen = selectedChannelId || selectedFriendId;
  const placeholderText = isChatOpen 
    ? `Message in ${headerContent}...`
    : 'Select a friend or channel to send messages.';

  return (
    <div className="flex flex-col flex-grow bg-gray-700">
      <div className="flex items-center h-14 px-4 border-b border-gray-600 shadow-md">
        <HashIcon className="w-5 h-5 mr-2 text-gray-400" />
        <h3 className="text-lg font-semibold text-white">
          {headerContent}
        </h3>
      </div>

      <div className="flex-grow p-4 overflow-y-auto">
        <div className="space-y-4">
          {isChatOpen ? (
            messages.map(msg => <MessageBubble key={msg.id} message={msg} />)
          ) : (
            <div className="flex items-center justify-center h-full text-lg text-gray-500">
              Select a friend to start chatting, or choose a channel on a server.
            </div>
          )}
        </div>
      </div>

      <div className="p-4">
        <input
          type="text"
          placeholder={placeholderText}
          className="w-full p-3 text-white bg-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400"
          disabled={!isChatOpen}
        />
      </div>
    </div>
  );
};

// --- Main Chat Content Component (Wrapper for the whole UI) ---

const ChatAppContent = ({ userName, userStatus, userPfpColor, userPfpUrl, setUserName, setUserStatus, setUserPfpColor, setUserPfpUrl, handleSignOut, userId }) => {
  // --- Existing App States ---
  const initialFriends = []; 
  const initialRequests = [];

  const [showSettings, setShowSettings] = useState(false);
  const [friends, setFriends] = useState(initialFriends);
  const [requests, setRequests] = useState(initialRequests);
  const [activeView, setActiveView] = useState('friends');
  const [activeChannelId, setActiveChannelId] = useState(null);
  const [activeFriendId, setActiveFriendId] = useState(initialFriends[0]?.id || null);

  // Filter requests for easier component consumption
  const incomingRequests = useMemo(() => requests.filter(req => req.receiverId === 'You'), [requests]);
  const outgoingRequests = useMemo(() => requests.filter(req => req.senderId === 'You'), [requests]);

  // Mock Friend Request Logic (Remains the same)
  const sendFriendRequest = useCallback((targetName) => { 
    // ... logic remains the same ...
    const friendName = targetName.trim();
    if (!friendName) return 'Username cannot be empty.';
    if (friendName.toLowerCase() === userName.toLowerCase()) return 'Cannot send a request to yourself.'; 
    
    const targetUser = initialMockUsers.find(u => u.name.toLowerCase() === friendName.toLowerCase());
    
    if (!targetUser) return 'User not found.';
    
    const friendId = targetUser.id;

    if (friends.some(f => f.id === friendId)) return `Already friends with ${targetUser.name}.`;
    
    if (requests.some(req => req.receiverId === friendId || req.senderId === friendId)) return 'A request is already pending with this user.';

    const newRequest = {
        id: Date.now().toString(),
        senderId: 'You',
        senderName: userName,
        receiverId: friendId,
        receiverName: targetUser.name,
    };
    
    setRequests(prev => [...prev, newRequest]);
    
    return null;
  }, [friends, requests, userName]);


  const acceptFriendRequest = useCallback((requestId, newFriendId, newFriendName) => {
    setRequests(prev => prev.filter(req => req.id !== requestId));
    
    const friendMock = initialMockUsers.find(u => u.id === newFriendId);

    const newFriend = {
        id: newFriendId,
        name: newFriendName,
        status: friendMock?.status || 'offline',
        pfpColor: friendMock?.pfpColor || 'bg-gray-500', 
        pfpUrl: null 
    };
    
    setFriends(prev => [...prev, newFriend]);
  }, []);

  const rejectFriendRequest = useCallback((requestId) => {
    setRequests(prev => prev.filter(req => req.id !== requestId));
  }, []);
  
  useEffect(() => {
    setActiveFriendId(friends[0]?.id || null);
  }, [friends]); 

  return (
    <div className="flex h-screen w-full overflow-hidden antialiased bg-gray-900 font-inter">
      <FriendsAndChannelList
        currentView={activeView}
        selectedServerId={activeView}
        channels={mockChannels}
        friends={friends}
        incomingRequests={incomingRequests}
        outgoingRequests={outgoingRequests}
        setSelectedChannelId={setActiveChannelId}
        selectedChannelId={activeChannelId}
        setSelectedFriendId={setActiveFriendId}
        selectedFriendId={activeFriendId}
        userName={userName}
        userStatus={userStatus}
        userPfpColor={userPfpColor}
        userPfpUrl={userPfpUrl}
        openSettings={() => setShowSettings(true)}
        sendFriendRequest={sendFriendRequest}
        acceptFriendRequest={acceptFriendRequest}
        rejectFriendRequest={rejectFriendRequest}
        userId={userId} 
      />

      <ChatArea
        messages={mockMessages}
        selectedChannelId={activeChannelId}
        selectedFriendId={activeFriendId}
        currentView={activeView}
        selectedServerId={activeView}
        friends={friends}
        userPfpColor={userPfpColor}
        userPfpUrl={userPfpUrl}
      />
      
      <SettingsModal
        isVisible={showSettings}
        onClose={() => setShowSettings(false)}
        userName={userName}
        userStatus={userStatus}
        userPfpColor={userPfpColor} 
        userPfpUrl={userPfpUrl}
        setUserName={setUserName}
        setUserStatus={setUserStatus}
        setUserPfpColor={setUserPfpColor} 
        setUserPfpUrl={setUserPfpUrl}
        handleSignOut={handleSignOut}
      />
    </div>
  );
};

// --- Auth Page Component (New) ---

const AuthPage = ({ view, setView, onLogin, onSignUp }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const isLogin = view === 'login';

    const handleAuth = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Basic validation
        if (!email || !password || (!isLogin && !displayName)) {
            setError('Please fill in all required fields.');
            setIsLoading(false);
            return;
        }

        try {
            if (isLogin) {
                await onLogin(email, password);
            } else {
                await onSignUp(email, password, displayName);
            }
        } catch (err) {
            setError(err.message);
            setIsLoading(false);
        }
    };

    const title = isLogin ? 'Welcome Back' : 'Create Account';
    const buttonText = isLogin ? 'Sign In' : 'Sign Up';

    return (
        <div className="flex items-center justify-center h-screen w-full bg-gray-900 font-inter p-4">
            <div className="w-full max-w-sm p-8 bg-gray-800 rounded-xl shadow-2xl space-y-6">
                <h1 className="text-4xl font-extrabold text-white text-center">{title}</h1>
                <p className="text-gray-400 text-center">
                    {isLogin ? 'Log in to continue chatting.' : 'Join the community!'}
                </p>

                <form onSubmit={handleAuth} className="space-y-4">
                    {!isLogin && (
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Display Name</label>
                            <input
                                type="text"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                className="w-full p-3 text-white bg-gray-700 rounded-lg border border-gray-600 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="Your Name"
                                required
                            />
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 text-white bg-gray-700 rounded-lg border border-gray-600 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 text-white bg-gray-700 rounded-lg border border-gray-600 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="********"
                            required
                        />
                    </div>

                    {error && (
                        <div className="p-3 text-sm font-medium text-red-300 bg-red-800/30 rounded-lg">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3 text-lg font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-indigo-900"
                    >
                        {isLoading ? (
                            <div className="flex items-center justify-center">
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                {isLogin ? 'Signing In...' : 'Signing Up...'}
                            </div>
                        ) : buttonText}
                    </button>
                </form>

                <div className="text-center text-sm text-gray-400">
                    {isLogin ? "Don't have an account?" : 'Already have an account?'}
                    <button
                        onClick={() => setView(isLogin ? 'signup' : 'login')}
                        className="ml-1 text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                    >
                        {isLogin ? 'Sign Up' : 'Sign In'}
                    </button>
                </div>
            </div>
        </div>
    );
};


// Main App Component (Routing Handler)
const App = () => {
  const [users, setUsers] = useState(initialMockUsers);
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState('login'); // 'login', 'signup', 'chat'

  // --- Profile States (Managed locally for simplicity after successful login/signup) ---
  const [userName, setUserName] = useState('New User');
  const [userStatus, setUserStatus] = useState('online');
  const [userPfpColor, setUserPfpColor] = useState('bg-indigo-500'); 
  const [userPfpUrl, setUserPfpUrl] = useState(null); 

  const handleLogin = (email, password) => {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      setCurrentUser(user);
      setUserName(user.name);
      setView('chat');
    } else {
      throw new Error('Invalid email or password.');
    }
  };

  const handleSignUp = (email, password, displayName) => {
    const userExists = users.some(u => u.email === email);
    if (userExists) {
      throw new Error('This email is already registered.');
    }

    const newUser = {
      id: `u${users.length + 1}`,
      name: displayName,
      email,
      password,
      status: 'online',
      pfpColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      pfpUrl: null,
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    setUserName(newUser.name);
    setView('chat');
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setView('login');
    setUserName('New User');
  };

  if (view === 'login' || view === 'signup') {
    return <AuthPage view={view} setView={setView} onLogin={handleLogin} onSignUp={handleSignUp} />;
  }

  // If view is 'chat', render the main application content
  return (
    <ChatAppContent
        userName={userName}
        userStatus={userStatus}
        userPfpColor={userPfpColor}
        userPfpUrl={userPfpUrl}
        setUserName={setUserName}
        setUserStatus={setUserStatus}
        setUserPfpColor={setUserPfpColor}
        setUserPfpUrl={setUserPfpUrl}
        handleSignOut={handleSignOut}
        userId={currentUser?.id} 
    />
  );
};

export default App;
